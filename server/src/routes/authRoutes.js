
const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  register,
  login,
  getMe,
} = require("../controllers/authController");

const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Quá nhiều yêu cầu, vui lòng thử lại sau",
  },
});

// Public routes
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

// Protected routes
router.get("/me", protect, getMe);

// Owner authorization test
router.get(
  "/owner-test",
  protect,
  authorize("owner"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Bạn có quyền Owner",
    });
  }
);

module.exports = router;
