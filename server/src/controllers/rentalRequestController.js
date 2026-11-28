const Contact = require("../models/Contact");
const Room = require("../models/Room");
const Building = require("../models/Building");
const Contract = require("../models/Contract");
const {
  validateContactInput,
} = require("../services/contactService");

const createRentalRequest = async (req, res, next) => {
  try {
    const { errors, value } = validateContactInput({
      roomId: req.body?.roomId,
      name: req.user.fullName,
      phone: req.body?.phone,
      message: req.body?.message,
    });

    if (errors.length) {
      return res.status(400).json({
        success: false,
        message: "Dữ liệu không hợp lệ",
        errors,
      });
    }

    const activeContract = await Contract.exists({
      tenantId: req.user._id,
      status: { $in: ["active", "pending"] },
    });

    if (activeContract) {
      return res.status(409).json({
        success: false,
        message: "Bạn đã có hợp đồng đang hiệu lực hoặc chờ hiệu lực",
      });
    }

    const room = await Room.findOne({
      _id: value.roomId,
      status: "available",
    }).lean();

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Phòng không tồn tại hoặc không còn trống",
      });
    }

    const building = await Building.findOne({
      _id: room.buildingId,
      isActive: true,
    }).lean();

    if (!building) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy dãy trọ",
      });
    }

    const existing = await Contact.exists({
      tenantId: req.user._id,
      roomId: room._id,
      type: "rental",
      status: { $in: ["new", "contacted"] },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Bạn đã gửi yêu cầu thuê phòng này",
      });
    }

    const request = await Contact.create({
      roomId: room._id,
      ownerId: building.ownerId,
      tenantId: req.user._id,
      type: "rental",
      name: req.user.fullName,
      phone: value.phone,
      message: value.message,
      status: "new",
    });

    return res.status(201).json({
      success: true,
      message: "Đã gửi yêu cầu thuê phòng. Vui lòng chờ chủ trọ liên hệ.",
      data: {
        _id: request._id,
        status: request.status,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Bạn đã gửi yêu cầu thuê phòng này",
      });
    }

    return next(error);
  }
};

const getMyRentalRequests = async (req, res, next) => {
  try {
    const requests = await Contact.find({
      tenantId: req.user._id,
      type: "rental",
    })
      .select("roomId status message createdAt updatedAt")
      .populate({
        path: "roomId",
        select: "roomNumber price status buildingId",
        populate: {
          path: "buildingId",
          select: "name address",
        },
      })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createRentalRequest,
  getMyRentalRequests,
};