const rateLimit = require('express-rate-limit');

const publicOrderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many purchase orders submitted from this IP. Please try again after 15 minutes.',
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: {
    message: 'Too many login attempts. Please try again later.',
  },
});

module.exports = { publicOrderLimiter, authLimiter };
