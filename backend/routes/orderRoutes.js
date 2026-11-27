const express = require('express');
const router = express.Router();
const {
  getOrders,
  getOrderById,
  updateOrderStatus,
  createPublicOrder,
  downloadOrderDocument,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { publicOrderLimiter } = require('../middleware/rateLimiter');

router.post('/public', publicOrderLimiter, createPublicOrder);

router.use(protect);
router.get('/', getOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', updateOrderStatus);
router.get('/:id/export/:format', downloadOrderDocument);

module.exports = router;
