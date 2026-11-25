const roomService = require("../services/roomService");

const handleControllerError = (res, error, fallbackMessage) => {
  if (error.status) {
    const payload = {
      success: false,
      message: error.message,
    };
    if (error.errors) {
      payload.errors = error.errors;
    }
    return res.status(error.status).json(payload);
  }

  console.error(fallbackMessage, error.message);
  return res.status(500).json({
    success: false,
    message: fallbackMessage,
  });
};

// GET /api/rooms
const getRooms = async (req, res) => {
  try {
    const result = await roomService.listOwnerRooms(req.user._id, req.query);
    return res.status(200).json({
      success: true,
      message: "Lấy danh sách phòng trọ thành công",
      data: result.rooms,
      pagination: result.pagination,
      summary: result.summary,
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Lỗi hệ thống khi lấy danh sách phòng trọ"
    );
  }
};

// GET /api/rooms/:id
const getRoomById = async (req, res) => {
  try {
    const room = await roomService.getOwnerRoomById(req.user._id, req.params.id);
    return res.status(200).json({
      success: true,
      message: "Lấy chi tiết phòng trọ thành công",
      data: room,
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Lỗi hệ thống khi lấy chi tiết phòng trọ"
    );
  }
};

// POST /api/rooms
const createRoom = async (req, res) => {
  try {
    const room = await roomService.createOwnerRoom(req.user._id, req.body);
    return res.status(201).json({
      success: true,
      message: "Tạo phòng trọ thành công",
      data: room,
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Lỗi hệ thống khi tạo phòng trọ"
    );
  }
};

// PUT /api/rooms/:id
const updateRoom = async (req, res) => {
  try {
    const room = await roomService.updateOwnerRoom(
      req.user._id,
      req.params.id,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Cập nhật phòng trọ thành công",
      data: room,
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Lỗi hệ thống khi cập nhật phòng trọ"
    );
  }
};

// DELETE /api/rooms/:id
const deleteRoom = async (req, res) => {
  try {
    const result = await roomService.deleteOwnerRoom(req.user._id, req.params.id);
    return res.status(200).json({
      success: true,
      message: "Xóa phòng trọ thành công",
      data: result,
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Lỗi hệ thống khi xóa phòng trọ"
    );
  }
};

module.exports = {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
};