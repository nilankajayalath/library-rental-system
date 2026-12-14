const { Book, BOOK_CATEGORIES, BOOK_FORMATS } = require('../models/Book');
const {
  uploadBufferToGridFS,
  streamGridFSFileToResponse,
  deleteGridFSFile,
} = require('../utils/gridfs');

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseFormatsInput(rawFormats, rawFormat) {
  const input = rawFormats !== undefined ? rawFormats : rawFormat;
  if (!input) return [];
  if (Array.isArray(input)) {
    return input.map((f) => String(f).trim()).filter(Boolean);
  }
  const str = String(input).trim();
  if (str.startsWith('[')) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) {
        return parsed.map((f) => String(f).trim()).filter(Boolean);
      }
    } catch {
    }
  }
  return str
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean);
}

async function listBooks(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      format = '',
      availability = 'all',
      page = '1',
      limit = '10',
    } = req.query;

    const query = {};
    const conditions = [];

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
      conditions.push({
        $or: [{ title: regex }, { author: regex }, { description: regex }],
      });
    }

    if (category && category !== 'all') {
      if (!BOOK_CATEGORIES.includes(category)) {
        return res.status(400).json({ message: `Invalid category: ${category}` });
      }
      conditions.push({ category });
    }

    if (format && format !== 'all') {
      if (!BOOK_FORMATS.includes(format)) {
        return res.status(400).json({ message: `Invalid format: ${format}` });
      }
      conditions.push({ formats: format });
    }

    if (availability === 'available') {
      conditions.push({ availableCopies: { $gt: 0 } });
    }

    if (conditions.length > 0) {
      query.$and = conditions;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [books, total] = await Promise.all([
      Book.find(query).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limitNum),
      Book.countDocuments(query),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limitNum));

    return res.json({
      books,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
      filters: {
        categories: BOOK_CATEGORIES,
        formats: BOOK_FORMATS,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getBookById(req, res, next) {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }
    return res.json({ book });
  } catch (err) {
    next(err);
  }
}

async function getBookCover(req, res, next) {
  try {
    const book = await Book.findById(req.params.id).select('coverImageId');
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    const found = await streamGridFSFileToResponse(book.coverImageId, res);
    if (!found) {
      return res.status(404).json({ message: 'Cover image file not found in GridFS.' });
    }
  } catch (err) {
    next(err);
  }
}

async function getCoverByFileId(req, res, next) {
  try {
    const found = await streamGridFSFileToResponse(req.params.fileId, res);
    if (!found) {
      return res.status(404).json({ message: 'Cover image file not found in GridFS.' });
    }
  } catch (err) {
    next(err);
  }
}

async function createBook(req, res, next) {
  let uploadedFileId = null;
  try {
    const { title, author, description, category, formats, format, availableCopies } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a cover image' });
    }

    const parsedFormats = [...new Set(parseFormatsInput(formats, format))];
    if (parsedFormats.length === 0) {
      return res.status(400).json({
        message: `Select at least one format (${BOOK_FORMATS.join(', ')})`,
      });
    }

    uploadedFileId = await uploadBufferToGridFS({
      buffer: req.file.buffer,
      filename: `${Date.now()}-${req.file.originalname}`,
      contentType: req.file.mimetype,
      metadata: {
        uploadedBy: req.user ? String(req.user._id) : 'system',
        originalName: req.file.originalname,
      },
    });

    const copies = Number(availableCopies);
    if (Number.isNaN(copies) || copies < 0) {
      await deleteGridFSFile(uploadedFileId);
      return res.status(400).json({ message: 'Available copies must be 0 or higher' });
    }

    const book = await Book.create({
      title,
      author,
      description,
      category,
      formats: parsedFormats,
      availableCopies: copies,
      coverImageId: uploadedFileId,
    });

    return res.status(201).json({ book });
  } catch (err) {
    if (uploadedFileId) {
      await deleteGridFSFile(uploadedFileId).catch(() => {});
    }
    next(err);
  }
}

module.exports = {
  listBooks,
  getBookById,
  getBookCover,
  getCoverByFileId,
  createBook,
};
