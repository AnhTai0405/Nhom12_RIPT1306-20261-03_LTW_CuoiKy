const express = require("express");

const {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
} = require("../controllers/roomController");

const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");

const router = express.Router();

router.use(protect, authorize("owner"));

router.route("/").get(getRooms).post(createRoom);

router
  .route("/:id")
  .get(getRoomById)
  .put(updateRoom)
  .delete(deleteRoom);

module.exports = router;