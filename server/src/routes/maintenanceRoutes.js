const express = require('express');
const controller = require('../controllers/maintenanceController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

const router = express.Router();

// Quyền kiểm tra ở server cho từng route, không chỉ ẩn nút ở giao diện
router.post('/', protect, authorize('tenant'), controller.createRequest);
router.delete('/:id', protect, authorize('tenant'), controller.cancelRequest);

router.get('/', protect, authorize('owner'), controller.listOwnerRequests);
router.patch('/:id/status', protect, authorize('owner'), controller.updateRequestStatus);

module.exports = router;