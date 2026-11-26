const express = require('express');
const tenantController = require('../controllers/tenantController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const maintenanceController = require('../controllers/maintenanceController');

const router = express.Router();

// Mọi route ở đây chỉ dành cho tenant đã đăng nhập
router.use(protect, authorize('tenant'));

router.get('/room', tenantController.getRoom);
router.get('/contract', tenantController.getContract);
router.get('/profile', tenantController.getProfile);
router.put('/profile', tenantController.updateProfile);
router.get('/maintenance', maintenanceController.listMyRequests);

// GET /tenant/invoices và /tenant/invoices/:id do A sở hữu, không viết ở đây

module.exports = router;