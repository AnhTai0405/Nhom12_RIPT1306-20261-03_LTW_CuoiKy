
const express = require("express");

const tenantController = require("../controllers/tenantController");
const tenantInvoiceController = require("../controllers/tenantInvoiceController");
const maintenanceController = require("../controllers/maintenanceController");

const {
  protect,
} = require("../middlewares/authMiddleware");

const {
  authorize,
} = require("../middlewares/roleMiddleware");

const router = express.Router();

router.use(protect);
router.use(authorize("tenant"));

router.get("/room", tenantController.getRoom);

router.get("/contract", tenantController.getContract);

router.get("/profile", tenantController.getProfile);

router.put("/profile", tenantController.updateProfile);

router.get(
  "/invoices",
  tenantInvoiceController.getInvoices
);

router.get(
  "/invoices/:id",
  tenantInvoiceController.getInvoiceById
);

router.get(
  "/maintenance",
  maintenanceController.listMyRequests
);

module.exports = router;
