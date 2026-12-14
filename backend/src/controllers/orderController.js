const env = require('../config/env');
const Cart = require('../models/Cart');
const { Book } = require('../models/Book');
const RentalOrder = require('../models/RentalOrder');
const { sendRentalConfirmationEmail } = require('../utils/emailService');

async function checkout(req, res, next) {
  const decrementedBooks = [];

  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.book');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Your rental cart is empty' });
    }

    const requestedByBook = new Map();
    const orderItems = [];

    for (const item of cart.items) {
      if (!item.book) {
        return res.status(400).json({ message: 'One or more books in your cart no longer exist.' });
      }
      if (!item.book.formats.includes(item.format)) {
        return res.status(400).json({
          message: `"${item.book.title}" is no longer available in ${item.format} format.`,
        });
      }

      const bookId = String(item.book._id);
      const currentTotal = requestedByBook.get(bookId) || 0;
      requestedByBook.set(bookId, currentTotal + item.quantity);

      orderItems.push({
        book: item.book._id,
        title: item.book.title,
        author: item.book.author,
        format: item.format,
        quantity: item.quantity,
        feePerBook: env.flatRentalFee,
      });
    }

    for (const [bookId, qtyNeeded] of requestedByBook.entries()) {
      const updated = await Book.findOneAndUpdate(
        { _id: bookId, availableCopies: { $gte: qtyNeeded } },
        { $inc: { availableCopies: -qtyNeeded } },
        { new: true }
      );

      if (!updated) {
        for (const rollback of decrementedBooks) {
          await Book.findByIdAndUpdate(rollback.bookId, {
            $inc: { availableCopies: rollback.qty },
          });
        }
        const currentBook = await Book.findById(bookId);
        const title = currentBook ? currentBook.title : 'selected book';
        const avail = currentBook ? currentBook.availableCopies : 0;
        return res.status(400).json({
          message: `Insufficient copies for "${title}". Requested ${qtyNeeded}, available ${avail}.`,
        });
      }

      decrementedBooks.push({ bookId, qty: qtyNeeded });
    }

    const totalCopies = orderItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalFee = totalCopies * env.flatRentalFee;

    const orderDate = new Date();
    const dueDate = new Date(orderDate.getTime() + env.rentalDays * 24 * 60 * 60 * 1000);

    const order = await RentalOrder.create({
      user: req.user._id,
      items: orderItems,
      totalFee,
      orderDate,
      dueDate,
    });

    cart.items = [];
    await cart.save();

    const emailStatus = await sendRentalConfirmationEmail({
      user: req.user,
      order,
    });

    return res.status(201).json({
      message: 'Rental order confirmed',
      order,
      emailStatus,
    });
  } catch (err) {
    for (const rollback of decrementedBooks) {
      await Book.findByIdAndUpdate(rollback.bookId, {
        $inc: { availableCopies: rollback.qty },
      }).catch(() => {});
    }
    next(err);
  }
}

async function getMyOrders(req, res, next) {
  try {
    const orders = await RentalOrder.find({ user: req.user._id }).sort({ orderDate: -1 });
    return res.json({ orders });
  } catch (err) {
    next(err);
  }
}

async function getOrderById(req, res, next) {
  try {
    const order = await RentalOrder.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!order) {
      return res.status(404).json({ message: 'Rental order not found.' });
    }
    return res.json({ order });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  checkout,
  getMyOrders,
  getOrderById,
};
