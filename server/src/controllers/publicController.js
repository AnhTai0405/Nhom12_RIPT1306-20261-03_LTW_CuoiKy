const publicService = require('../services/publicService');

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const listRooms = async (req, res, next) => {
  try {
    const { errors, params } = publicService.parseListQuery(req.query);
    if (errors.length > 0) {
      return res
        .status(400)
        .json({ success: false, message: 'Tham số truy vấn không hợp lệ', errors });
    }

    const { items, meta } = await publicService.listPublicRooms(params);
    return res.status(200).json({ success: true, data: items, meta });
  } catch (error) {
    return next(error);
  }
};

const getRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_REGEX.test(id)) {
      return res.status(400).json({ success: false, message: 'ID phòng không hợp lệ' });
    }

    const room = await publicService.getPublicRoomById(id);
    // Phòng đã thuê / dãy ngừng hoạt động cũng trả 404, không tiết lộ là phòng có tồn tại
    if (!room) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy phòng' });
    }

    return res.status(200).json({ success: true, data: room });
  } catch (error) {
    return next(error);
  }
};

module.exports = { listRooms, getRoom };