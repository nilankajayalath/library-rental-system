const mongoose = require('mongoose');
const { BOOK_FORMATS } = require('./Book');

const orderItemSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    author: {
      type: String,
      required: true,
    },
    format: {
      type: String,
      required: true,
      enum: BOOK_FORMATS,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    feePerBook: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const rentalOrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Rental order must contain at least one book',
      },
    },
    totalFee: {
      type: Number,
      required: true,
      min: 0,
    },
    orderDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RentalOrder', rentalOrderSchema);
