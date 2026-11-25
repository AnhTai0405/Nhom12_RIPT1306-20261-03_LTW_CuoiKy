const mongoose = require("mongoose");
const Building = require("../models/Building");
const Room = require("../models/Room");

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const isValidObjectId = (id) =>
  typeof id === "string" &&
  OBJECT_ID_REGEX.test(id) &&
  mongoose.Types.ObjectId.isValid(id);

const parseNonNegativeNumber = (value) => {
  if (typeof value === "boolean" || value === null || value === "") {
    return NaN;
  }
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : NaN;
};

const validateBuildingPayload = (rawBody, { isUpdate = false } = {}) => {
  const body =
    rawBody && typeof rawBody === "object" && !Array.isArray(rawBody)
      ? rawBody
      : {};

  const errors = {};
  const data = {};

  if (typeof body.name !== "string" || body.name.trim().length < 2) {
    errors.name = "Tên dãy trọ phải từ 2 ký tự trở lên";
  } else if (body.name.trim().length > 120) {
    errors.name = "Tên dãy trọ không vượt quá 120 ký tự";
  } else {
    data.name = body.name.trim();
  }

  if (typeof body.address !== "string" || body.address.trim().length < 5) {
    errors.address = "Địa chỉ phải từ 5 ký tự trở lên";
  } else if (body.address.trim().length > 255) {
    errors.address = "Địa chỉ không vượt quá 255 ký tự";
  } else {
    data.address = body.address.trim();
  }

  if (body.description !== undefined) {
    if (typeof body.description !== "string") {
      errors.description = "Mô tả phải là chuỗi ký tự";
    } else if (body.description.trim().length > 1000) {
      errors.description = "Mô tả không vượt quá 1000 ký tự";
    } else {
      data.description = body.description.trim();
    }
  } else if (!isUpdate) {
    data.description = "";
  }

  if (body.electricityPrice !== undefined) {
    const parsed = parseNonNegativeNumber(body.electricityPrice);
    if (Number.isNaN(parsed)) {
      errors.electricityPrice = "Đơn giá điện phải là số không âm";
    } else {
      data.electricityPrice = Math.round(parsed);
    }
  } else if (!isUpdate) {
    data.electricityPrice = 3500;
  }

  if (body.waterPrice !== undefined) {
    const parsed = parseNonNegativeNumber(body.waterPrice);
    if (Number.isNaN(parsed)) {
      errors.waterPrice = "Đơn giá nước phải là số không âm";
    } else {
      data.waterPrice = Math.round(parsed);
    }
  } else if (!isUpdate) {
    data.waterPrice = 20000;
  }

  // Sẵn sàng tương thích khi A bổ sung trường serviceFee vào Building schema theo V3
  if (body.serviceFee !== undefined) {
    const parsed = parseNonNegativeNumber(body.serviceFee);
    if (Number.isNaN(parsed)) {
      errors.serviceFee = "Phí dịch vụ phải là số không âm";
    } else if (Building.schema.path("serviceFee")) {
      data.serviceFee = Math.round(parsed);
    }
  }

  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") {
      errors.isActive = "Trạng thái hoạt động phải là kiểu boolean";
    } else {
      data.isActive = body.isActive;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data,
  };
};

// GET /api/buildings
const getBuildings = async (req, res) => {
  try {
    const buildings = await Building.find({ ownerId: req.user._id })
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    if (buildings.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Lấy danh sách dãy trọ thành công",
        data: [],
      });
    }

    const buildingIds = buildings.map((b) => b._id);
    const roomCounts = await Room.aggregate([
      { $match: { buildingId: { $in: buildingIds } } },
      { $group: { _id: "$buildingId", count: { $sum: 1 } } },
    ]);

    const countMap = new Map(
      roomCounts.map((item) => [item._id.toString(), item.count])
    );

    const result = buildings.map((building) => ({
      ...building,
      roomCount: countMap.get(building._id.toString()) || 0,
    }));

    return res.status(200).json({
      success: true,
      message: "Lấy danh sách dãy trọ thành công",
      data: result,
    });
  } catch (error) {
    console.error("getBuildings error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Lỗi hệ thống khi lấy danh sách dãy trọ",
    });
  }
};

// GET /api/buildings/:id
const getBuildingById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Mã dãy trọ không hợp lệ",
      });
    }

    const building = await Building.findById(id).lean();

    if (!building) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy dãy trọ",
      });
    }

    if (building.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền truy cập dãy trọ này",
      });
    }

    const roomCount = await Room.countDocuments({ buildingId: building._id });

    return res.status(200).json({
      success: true,
      message: "Lấy thông tin dãy trọ thành công",
      data: {
        ...building,
        roomCount,
      },
    });
  } catch (error) {
    console.error("getBuildingById error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Lỗi hệ thống khi lấy chi tiết dãy trọ",
    });
  }
};

// POST /api/buildings
const createBuilding = async (req, res) => {
  try {
    const { isValid, errors, data } = validateBuildingPayload(req.body, {
      isUpdate: false,
    });

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Dữ liệu dãy trọ không hợp lệ",
        errors,
      });
    }

    const building = await Building.create({
      ...data,
      ownerId: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Tạo dãy trọ thành công",
      data: {
        ...building.toObject(),
        roomCount: 0,
      },
    });
  } catch (error) {
    console.error("createBuilding error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Lỗi hệ thống khi tạo dãy trọ",
    });
  }
};

// PUT /api/buildings/:id
const updateBuilding = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Mã dãy trọ không hợp lệ",
      });
    }

    const { isValid, errors, data } = validateBuildingPayload(req.body, {
      isUpdate: true,
    });

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Dữ liệu cập nhật dãy trọ không hợp lệ",
        errors,
      });
    }

    const building = await Building.findById(id);

    if (!building) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy dãy trọ",
      });
    }

    if (building.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền chỉnh sửa dãy trọ này",
      });
    }

    Object.assign(building, data);
    await building.save();

    const roomCount = await Room.countDocuments({ buildingId: building._id });

    return res.status(200).json({
      success: true,
      message: "Cập nhật dãy trọ thành công",
      data: {
        ...building.toObject(),
        roomCount,
      },
    });
  } catch (error) {
    console.error("updateBuilding error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Lỗi hệ thống khi cập nhật dãy trọ",
    });
  }
};

// DELETE /api/buildings/:id
const deleteBuilding = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Mã dãy trọ không hợp lệ",
      });
    }

    const building = await Building.findById(id);

    if (!building) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy dãy trọ",
      });
    }

    if (building.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền xóa dãy trọ này",
      });
    }

    const roomCount = await Room.countDocuments({ buildingId: building._id });

    if (roomCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Không thể xóa dãy trọ vì vẫn còn ${roomCount} phòng trực thuộc`,
      });
    }

    await building.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Xóa dãy trọ thành công",
      data: { _id: building._id },
    });
  } catch (error) {
    console.error("deleteBuilding error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Lỗi hệ thống khi xóa dãy trọ",
    });
  }
};

module.exports = {
  getBuildings,
  getBuildingById,
  createBuilding,
  updateBuilding,
  deleteBuilding,
};