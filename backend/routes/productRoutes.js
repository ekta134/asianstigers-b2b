const express = require('express');
const router = express.Router();
const {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  bulkActionProducts,
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);
router.route('/').get(getProducts).post(upload.array('images', 8), createProduct);
router.post('/bulk', bulkActionProducts);
router.route('/:id').put(upload.array('images', 8), updateProduct).delete(deleteProduct);

module.exports = router;
