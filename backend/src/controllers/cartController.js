const Cart = require('../models/Cart');
const { Book, BOOK_FORMATS } = require('../models/Book');

function getBookQuantityInCart(items, bookId, excludeFormat = null) {
  return items.reduce((sum, item) => {
    const id = String(item.book._id || item.book);
    if (id === String(bookId) && item.format !== excludeFormat) {
      return sum + item.quantity;
    }
    return sum;
  }, 0);
}

async function getPopulatedCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate('items.book');
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    return cart;
  }

  const validItems = cart.items.filter((item) => Boolean(item.book));
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }
  return cart;
}

async function getCart(req, res, next) {
  try {
    const cart = await getPopulatedCart(req.user._id);
    return res.json({ cart });
  } catch (err) {
    next(err);
  }
}

async function addToCart(req, res, next) {
  try {
    const { bookId, format, quantity = 1 } = req.body;
    const qty = parseInt(quantity, 10);

    if (!bookId || !format) {
      return res.status(400).json({ message: 'bookId and format are required.' });
    }
    if (!BOOK_FORMATS.includes(format)) {
      return res.status(400).json({ message: `Invalid format: ${format}` });
    }
    if (Number.isNaN(qty) || qty < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1.' });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }
    if (!book.formats.includes(format)) {
      return res.status(400).json({
        message: `"${book.title}" is not available in ${format} format.`,
      });
    }
    if (book.availableCopies < 1) {
      return res.status(400).json({
        message: `"${book.title}" currently has no available copies.`,
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => String(item.book) === String(bookId) && item.format === format
    );

    const otherFormatQty = getBookQuantityInCart(cart.items, bookId, format);
    const currentSameFormatQty = existingIndex >= 0 ? cart.items[existingIndex].quantity : 0;
    const newTotalForBook = otherFormatQty + currentSameFormatQty + qty;

    if (newTotalForBook > book.availableCopies) {
      return res.status(400).json({
        message: `Only ${book.availableCopies} copies of "${book.title}" are available.`,
      });
    }

    if (existingIndex >= 0) {
      cart.items[existingIndex].quantity += qty;
    } else {
      cart.items.push({ book: book._id, format, quantity: qty });
    }

    await cart.save();
    const populated = await getPopulatedCart(req.user._id);
    return res.status(200).json({ cart: populated });
  } catch (err) {
    next(err);
  }
}

async function updateCartItem(req, res, next) {
  try {
    const { bookId, format, quantity } = req.body;
    const qty = parseInt(quantity, 10);

    if (!bookId || !format || Number.isNaN(qty)) {
      return res.status(400).json({ message: 'bookId, format, and quantity are required.' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }

    const index = cart.items.findIndex(
      (item) => String(item.book) === String(bookId) && item.format === format
    );
    if (index === -1) {
      return res.status(404).json({ message: 'Item not found in cart.' });
    }

    if (qty <= 0) {
      cart.items.splice(index, 1);
      await cart.save();
      const populated = await getPopulatedCart(req.user._id);
      return res.json({ cart: populated });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    const otherFormatQty = getBookQuantityInCart(cart.items, bookId, format);
    if (otherFormatQty + qty > book.availableCopies) {
      return res.status(400).json({
        message: `Only ${book.availableCopies} copies of "${book.title}" are available.`,
      });
    }

    cart.items[index].quantity = qty;
    await cart.save();
    const populated = await getPopulatedCart(req.user._id);
    return res.json({ cart: populated });
  } catch (err) {
    next(err);
  }
}

async function removeCartItem(req, res, next) {
  try {
    const bookId = req.body.bookId || req.query.bookId;
    const format = req.body.format || req.query.format;

    if (!bookId || !format) {
      return res.status(400).json({ message: 'bookId and format are required.' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found.' });
    }

    cart.items = cart.items.filter(
      (item) => !(String(item.book) === String(bookId) && item.format === format)
    );
    await cart.save();
    const populated = await getPopulatedCart(req.user._id);
    return res.json({ cart: populated });
  } catch (err) {
    next(err);
  }
}

async function clearCart(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    const populated = await getPopulatedCart(req.user._id);
    return res.json({ cart: populated });
  } catch (err) {
    next(err);
  }
}

async function mergeGuestCart(req, res, next) {
  try {
    const incomingItems = Array.isArray(req.body.items) ? req.body.items : [];
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    for (const incoming of incomingItems) {
      if (!incoming.bookId || !BOOK_FORMATS.includes(incoming.format)) continue;
      const qty = Math.max(1, parseInt(incoming.quantity, 10) || 1);

      const book = await Book.findById(incoming.bookId);
      if (!book || !book.formats.includes(incoming.format) || book.availableCopies < 1) {
        continue;
      }

      const existingIndex = cart.items.findIndex(
        (item) =>
          String(item.book) === String(incoming.bookId) && item.format === incoming.format
      );

      const otherFormatQty = getBookQuantityInCart(
        cart.items,
        incoming.bookId,
        incoming.format
      );
      const currentQty = existingIndex >= 0 ? cart.items[existingIndex].quantity : 0;
      const maxAddable = Math.max(0, book.availableCopies - otherFormatQty - currentQty);
      const addQty = Math.min(qty, maxAddable);

      if (addQty > 0) {
        if (existingIndex >= 0) {
          cart.items[existingIndex].quantity += addQty;
        } else {
          cart.items.push({ book: book._id, format: incoming.format, quantity: addQty });
        }
      }
    }

    await cart.save();
    const populated = await getPopulatedCart(req.user._id);
    return res.json({ cart: populated });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeGuestCart,
};
