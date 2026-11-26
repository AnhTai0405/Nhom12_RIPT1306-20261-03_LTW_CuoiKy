
const express = require("express");

const {
  getTenants,
  getTenantById,
} = require("../controllers/tenantController");

const {
  protect,
} = require("../middlewares/authMiddleware");

const {
  authorize,
} = require("../middlewares/roleMiddleware");

const router = express.Router();

router.use(protect);
router.use(authorize("owner"));

router.get("/", getTenants);
router.get("/:id", getTenantById);

module.exports = router;
