const express = require('express');
const controller = require('../controllers/maintenanceController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const { uploadMaintenanceImages } = require('../middlewares/uploadMiddleware');

const router = express.Router();

// Quyền kiểm tra ở server cho từng route, không chỉ ẩn nút ở giao diện
// protect và authorize đứng TRƯỚC upload, để người chưa đăng nhập hoặc sai vai trò không gửi được file nào
router.post('/', protect, authorize('tenant'), uploadMaintenanceImages, controller.createRequest);
router.delete('/:id', protect, authorize('tenant'), controller.cancelRequest);

router.get('/', protect, authorize('owner'), controller.listOwnerRequests);
router.patch('/:id/status', protect, authorize('owner'), controller.updateRequestStatus);

module.exports = router;