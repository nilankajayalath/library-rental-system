const express = require('express');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeGuestCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.post('/', addToCart);
router.post('/merge', mergeGuestCart);
router.put('/item', updateCartItem);
router.delete('/item', removeCartItem);
router.delete('/', clearCart);

module.exports = router;
