
const express = require("express");

const {
  getInvoices,
  getInvoiceById,
} = require("../controllers/invoiceController");

const {
  protect,
} = require("../middlewares/authMiddleware");

const {
  authorize,
} = require("../middlewares/roleMiddleware");

const router = express.Router();

router.use(protect);
router.use(authorize("owner"));

router.get("/", getInvoices);
router.get("/:id", getInvoiceById);

module.exports = router;
