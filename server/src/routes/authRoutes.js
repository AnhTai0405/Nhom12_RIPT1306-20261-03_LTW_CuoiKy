
const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  register,
  login,
  getMe,
} = require("../controllers/authController");

const {
  protect,
} = require("../middlewares/authMiddleware");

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

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", protect, getMe);

module.exports = router;
const { authorize } = require("../middlewares/roleMiddleware");

router.get("/owner-test", protect, authorize("owner"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Ban co quyen Owner",
  });
});