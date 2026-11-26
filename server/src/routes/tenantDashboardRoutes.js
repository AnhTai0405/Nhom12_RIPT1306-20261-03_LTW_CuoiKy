const express = require('express');
const { getDashboard } = require('../controllers/tenantController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

const router = express.Router();

router.get('/', protect, authorize('tenant'), getDashboard);

module.exports = router;