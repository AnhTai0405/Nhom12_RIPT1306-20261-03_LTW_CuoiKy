const express = require('express');
const {
  submitContact,
  listContacts,
  updateStatus,
  removeContact,
} = require('../controllers/contactController');
const { createRateLimiter } = require('../middlewares/rateLimiter');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

const router = express.Router();

const contactLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: 'Bạn gửi quá nhiều liên hệ. Vui lòng thử lại sau ít phút.',
});

// Công khai (C04)
router.post('/', contactLimiter, submitContact);

// Chỉ chủ trọ đã đăng nhập: kiểm tra quyền bằng middleware ở server
router.get('/', protect, authorize('owner'), listContacts);
router.patch('/:id/status', protect, authorize('owner'), updateStatus);
router.delete('/:id', protect, authorize('owner'), removeContact);

module.exports = router;