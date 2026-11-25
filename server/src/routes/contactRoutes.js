const express = require('express');
const { submitContact } = require('../controllers/contactController');
const { createRateLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

// 5 lượt gửi / 10 phút / IP
const contactLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: 'Bạn gửi quá nhiều liên hệ. Vui lòng thử lại sau ít phút.',
});

// Công khai: khách chưa đăng nhập cũng gửi được
router.post('/', contactLimiter, submitContact);

// C05 sẽ thêm: GET /, PATCH /:id/status, DELETE /:id (chỉ owner)

module.exports = router;