
const express = require("express");

const {
  getInvoices,
  getInvoiceById,
} = require("../controllers/invoiceController");

const {
  getInvoiceOptions,
  createInvoice,
} = require("../controllers/invoiceCreateController");

const {
  updateInvoicePayment,
} = require("../controllers/invoicePaymentController");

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
router.get("/options", getInvoiceOptions);
router.get("/:id", getInvoiceById);

router.post("/", createInvoice);
router.put("/:id", updateInvoicePayment);

module.exports = router;
