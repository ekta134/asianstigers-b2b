const express = require('express');
const router = express.Router();
const { getStorefrontBySlug } = require('../controllers/storefrontController');

router.get('/:sellerSlug', getStorefrontBySlug);

module.exports = router;
