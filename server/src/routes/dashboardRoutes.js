const express = require("express");
const { getOwnerDashboard } = require("../controllers/dashboardController");
const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

router.get("/owner", protect, authorize("owner"), getOwnerDashboard);

module.exports = router;