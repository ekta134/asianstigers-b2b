const express = require('express');
const router = express.Router();
const { loginSeller, getMe, updateBusinessProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const upload = require('../middleware/uploadMiddleware');

router.post('/login', authLimiter, loginSeller);
router.get('/me', protect, getMe);
router.put('/profile', protect, upload.single('logo'), updateBusinessProfile);

module.exports = router;
