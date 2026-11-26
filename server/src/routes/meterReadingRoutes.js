
const express = require("express");

const {
  getMeterReadings,
  getMeterReadingById,
  getMeterReadingOptions,
  createMeterReading,
  updateMeterReading,
} = require("../controllers/meterReadingController");

const {
  bulkSaveMeterReadings,
} = require("../controllers/meterReadingBulkController");

const {
  protect,
} = require("../middlewares/authMiddleware");

const {
  authorize,
} = require("../middlewares/roleMiddleware");

const router = express.Router();

router.use(protect);
router.use(authorize("owner"));

router.get("/", getMeterReadings);
router.get("/options", getMeterReadingOptions);
router.get("/:id", getMeterReadingById);
router.post("/bulk", bulkSaveMeterReadings);
router.post("/", createMeterReading);
router.put("/:id", updateMeterReading);

module.exports = router;
