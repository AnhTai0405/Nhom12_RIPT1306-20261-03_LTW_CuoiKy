const express = require("express");

const {
  submitContact,
  listContacts,
  updateStatus,
  removeContact,
} = require("../controllers/contactController");

const {
  createRentalRequest,
  getMyRentalRequests,
} = require("../controllers/rentalRequestController");

const {
  createRateLimiter,
} = require("../middlewares/rateLimiter");

const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

const contactLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: "Bạn gửi quá nhiều liên hệ. Vui lòng thử lại sau ít phút.",
});

router.post("/", contactLimiter, submitContact);

router.post(
  "/rental",
  protect,
  authorize("tenant"),
  contactLimiter,
  createRentalRequest
);

router.get(
  "/my-rentals",
  protect,
  authorize("tenant"),
  getMyRentalRequests
);

router.get(
  "/",
  protect,
  authorize("owner"),
  listContacts
);

router.patch(
  "/:id/status",
  protect,
  authorize("owner"),
  updateStatus
);

router.delete(
  "/:id",
  protect,
  authorize("owner"),
  removeContact
);

module.exports = router;