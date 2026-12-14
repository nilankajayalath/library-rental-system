const express = require('express');
const {
  listBooks,
  getBookById,
  getBookCover,
  getCoverByFileId,
  createBook,
} = require('../controllers/bookController');
const { protect } = require('../middleware/authMiddleware');
const { uploadCover } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', listBooks);
router.get('/cover/:fileId', getCoverByFileId);
router.get('/:id/cover', getBookCover);
router.get('/:id', getBookById);
router.post('/', protect, uploadCover.single('coverImage'), createBook);

module.exports = router;
