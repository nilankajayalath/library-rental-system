const mongoose = require('mongoose');

const BOOK_CATEGORIES = ['Fiction', 'Non-Fiction', 'Academic', 'Comics'];
const BOOK_FORMATS = ['Hardcover', 'Paperback', 'E-Book'];

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      maxlength: [120, 'Author cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    coverImageId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Cover image GridFS ID is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: BOOK_CATEGORIES,
        message: `Category must be one of: ${BOOK_CATEGORIES.join(', ')}`,
      },
    },
    formats: {
      type: [String],
      required: [true, 'At least one format is required'],
      enum: {
        values: BOOK_FORMATS,
        message: `Format must be one of: ${BOOK_FORMATS.join(', ')}`,
      },
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Book must support at least one format',
      },
    },
    availableCopies: {
      type: Number,
      required: [true, 'Available copies count is required'],
      min: [0, 'Available copies cannot be negative'],
      default: 1,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

bookSchema.virtual('coverUrl').get(function getCoverUrl() {
  return `/api/books/${this._id}/cover`;
});

bookSchema.index({ title: 'text', author: 'text', description: 'text' });
bookSchema.index({ category: 1, formats: 1, availableCopies: 1 });

const Book = mongoose.model('Book', bookSchema);

module.exports = {
  Book,
  BOOK_CATEGORIES,
  BOOK_FORMATS,
};
