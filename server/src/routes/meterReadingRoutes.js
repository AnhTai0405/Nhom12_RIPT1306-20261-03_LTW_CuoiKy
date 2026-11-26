
const express = require("express");

const {
  getMeterReadings,
  getMeterReadingById,
  getMeterReadingOptions,
} = require("../controllers/meterReadingController");

const {
  createMeterReading,
  updateMeterReading,
  bulkSaveMeterReadings,
} = require("../controllers/meterReadingWriteController");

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
