const mongoose = require("mongoose");
const Building = require("../models/Building");
const Room = require("../models/Room");
const Contract = require("../models/Contract");
const Invoice = require("../models/Invoice");
const MeterReading = require("../models/MeterReading");
const Maintenance = require("../models/Maintenance");

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const ALLOWED_STATUSES = ["available", "occupied", "maintenance"];

const SORT_OPTIONS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, roomNumber: 1 },
  price_desc: { price: -1, roomNumber: 1 },
  area_asc: { area: 1, roomNumber: 1 },
  area_desc: { area: -1, roomNumber: 1 },
  room_asc: { roomNumber: 1, _id: 1 },
};

const createHttpError = (status, message, errors = null) => {
  const err = new Error(message);
  err.status = status;
  if (errors) {
    err.errors = errors;
  }
  return err;
};

const isValidObjectId = (id) =>
  typeof id === "string" &&
  OBJECT_ID_REGEX.test(id) &&
  mongoose.Types.ObjectId.isValid(id);

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseFiniteNumber = (value) => {
  if (typeof value === "boolean" || value === null || value === "") {
    return NaN;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : NaN;
};

const parsePositiveInt = (value, fallback, { min = 1, max = 100 } = {}) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < min) {
    return NaN;
  }
  return Math.min(num, max);
};

const validateMeterObject = (meterObj, fieldLabel) => {
  if (!meterObj || typeof meterObj !== "object" || Array.isArray(meterObj)) {
    return { error: `${fieldLabel} phải có dạng { electricity, water }` };
  }

  const electricity = parseFiniteNumber(meterObj.electricity);
  const water = parseFiniteNumber(meterObj.water);

  if (Number.isNaN(electricity) || electricity < 0) {
    return { error: `Chỉ số điện trong ${fieldLabel} phải là số không âm` };
  }

  if (Number.isNaN(water) || water < 0) {
    return { error: `Chỉ số nước trong ${fieldLabel} phải là số không âm` };
  }

  return {
    value: {
      electricity,
      water,
    },
  };
};

const validateRoomPayload = (rawBody, { isUpdate = false } = {}) => {
  const body =
    rawBody && typeof rawBody === "object" && !Array.isArray(rawBody)
      ? rawBody
      : {};

  const errors = {};
  const data = {};

  if (body.lastMeterReading !== undefined) {
    errors.lastMeterReading =
      "Không được phép chỉnh sửa trực tiếp chỉ số công tơ gần nhất";
  }

  if (!isUpdate || body.buildingId !== undefined) {
    if (!isValidObjectId(body.buildingId)) {
      errors.buildingId = "Dãy trọ không hợp lệ";
    } else {
      data.buildingId = body.buildingId;
    }
  }

  if (!isUpdate || body.roomNumber !== undefined) {
    if (
      typeof body.roomNumber !== "string" ||
      body.roomNumber.trim().length < 1
    ) {
      errors.roomNumber = "Số phòng không được để trống";
    } else if (body.roomNumber.trim().length > 30) {
      errors.roomNumber = "Số phòng không vượt quá 30 ký tự";
    } else {
      data.roomNumber = body.roomNumber.trim();
    }
  }

  if (!isUpdate || body.price !== undefined) {
    const price = parseFiniteNumber(body.price);
    if (Number.isNaN(price) || price < 0) {
      errors.price = "Giá thuê phải là số không âm";
    } else {
      data.price = Math.round(price);
    }
  }

  if (!isUpdate || body.area !== undefined) {
    const area = parseFiniteNumber(body.area);
    if (Number.isNaN(area) || area <= 0 || area > 1000) {
      errors.area = "Diện tích phải lớn hơn 0 và không vượt quá 1000 m²";
    } else {
      data.area = Number(area.toFixed(2));
    }
  }

  if (body.floor !== undefined) {
    const floor = parseFiniteNumber(body.floor);
    if (
      Number.isNaN(floor) ||
      !Number.isInteger(floor) ||
      floor < 0 ||
      floor > 100
    ) {
      errors.floor = "Tầng phải là số nguyên từ 0 đến 100";
    } else {
      data.floor = floor;
    }
  } else if (!isUpdate) {
    data.floor = 1;
  }

  if (body.maxOccupants !== undefined) {
    const maxOccupants = parseFiniteNumber(body.maxOccupants);
    if (
      Number.isNaN(maxOccupants) ||
      !Number.isInteger(maxOccupants) ||
      maxOccupants < 1 ||
      maxOccupants > 20
    ) {
      errors.maxOccupants = "Số người tối đa phải là số nguyên từ 1 đến 20";
    } else {
      data.maxOccupants = maxOccupants;
    }
  } else if (!isUpdate) {
    data.maxOccupants = 2;
  }

  if (body.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(body.status)) {
      errors.status =
        "Trạng thái phòng chỉ nhận: available, occupied, maintenance";
    } else if (!isUpdate && body.status === "occupied") {
      errors.status =
        "Không thể tạo phòng ở trạng thái đang thuê; trạng thái này do hợp đồng cập nhật";
    } else {
      data.status = body.status;
    }
  } else if (!isUpdate) {
    data.status = "available";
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

  if (body.images !== undefined) {
    if (
      !Array.isArray(body.images) ||
      body.images.length > 10 ||
      body.images.some((img) => typeof img !== "string" || !img.trim())
    ) {
      errors.images = "Danh sách ảnh không hợp lệ (tối đa 10 đường dẫn chuỗi)";
    } else {
      data.images = body.images.map((img) => img.trim());
    }
  } else if (!isUpdate) {
    data.images = [];
  }

  if (body.initialMeterReading !== undefined) {
    const meterResult = validateMeterObject(
      body.initialMeterReading,
      "chỉ số công tơ ban đầu"
    );
    if (meterResult.error) {
      errors.initialMeterReading = meterResult.error;
    } else if (Room.schema.path("initialMeterReading")) {
      data.initialMeterReading = meterResult.value;
    }
  }

  if (
    isUpdate &&
    Object.keys(data).length === 0 &&
    Object.keys(errors).length === 0
  ) {
    throw createHttpError(400, "Không có trường dữ liệu hợp lệ để cập nhật");
  }

  if (Object.keys(errors).length > 0) {
    throw createHttpError(400, "Dữ liệu phòng trọ không hợp lệ", errors);
  }

  return data;
};

const verifyBuildingOwnership = async (buildingId, ownerId) => {
  if (!isValidObjectId(buildingId)) {
    throw createHttpError(400, "Mã dãy trọ không hợp lệ");
  }

  const building = await Building.findById(buildingId).lean();
  if (!building) {
    throw createHttpError(404, "Không tìm thấy dãy trọ");
  }

  if (building.ownerId.toString() !== ownerId.toString()) {
    throw createHttpError(403, "Bạn không có quyền thao tác trên dãy trọ này");
  }

  return building;
};

const findOwnedRoomOrThrow = async (roomId, ownerId) => {
  if (!isValidObjectId(roomId)) {
    throw createHttpError(400, "Mã phòng trọ không hợp lệ");
  }

  const room = await Room.findById(roomId).populate(
    "buildingId",
    "ownerId name address electricityPrice waterPrice isActive"
  );

  if (!room) {
    throw createHttpError(404, "Không tìm thấy phòng trọ");
  }

  if (
    !room.buildingId ||
    room.buildingId.ownerId.toString() !== ownerId.toString()
  ) {
    throw createHttpError(403, "Bạn không có quyền truy cập phòng trọ này");
  }

  return room;
};

const listOwnerRooms = async (ownerId, query = {}) => {
  const page = parsePositiveInt(query.page, 1, { min: 1, max: 10000 });
  const limit = parsePositiveInt(query.limit, 10, { min: 1, max: 100 });

  if (Number.isNaN(page) || Number.isNaN(limit)) {
    throw createHttpError(400, "Tham số phân trang page hoặc limit không hợp lệ");
  }

  const sortKey = query.sort || "newest";
  const sortSpec = SORT_OPTIONS[sortKey];
  if (!sortSpec) {
    throw createHttpError(400, "Tham số sắp xếp sort không hợp lệ");
  }

  const ownerBuildings = await Building.find({ ownerId }).select("_id").lean();
  const ownerBuildingIds = ownerBuildings.map((b) => b._id);

  if (ownerBuildingIds.length === 0) {
    return {
      rooms: [],
      pagination: {
        page: 1,
        limit,
        totalItems: 0,
        totalPages: 0,
      },
      summary: {
        total: 0,
        available: 0,
        occupied: 0,
        maintenance: 0,
      },
    };
  }

  const filter = {
    buildingId: { $in: ownerBuildingIds },
  };

  if (query.buildingId) {
    await verifyBuildingOwnership(query.buildingId, ownerId);
    filter.buildingId = new mongoose.Types.ObjectId(query.buildingId);
  }

  if (query.status) {
    if (!ALLOWED_STATUSES.includes(query.status)) {
      throw createHttpError(400, "Trạng thái lọc không hợp lệ");
    }
    filter.status = query.status;
  }

  const hasMinPrice = query.minPrice !== undefined && query.minPrice !== "";
  const hasMaxPrice = query.maxPrice !== undefined && query.maxPrice !== "";
  if (hasMinPrice || hasMaxPrice) {
    const priceFilter = {};
    let minVal = null;
    let maxVal = null;

    if (hasMinPrice) {
      minVal = parseFiniteNumber(query.minPrice);
      if (Number.isNaN(minVal) || minVal < 0) {
        throw createHttpError(400, "Giá tối thiểu phải là số không âm");
      }
      priceFilter.$gte = minVal;
    }

    if (hasMaxPrice) {
      maxVal = parseFiniteNumber(query.maxPrice);
      if (Number.isNaN(maxVal) || maxVal < 0) {
        throw createHttpError(400, "Giá tối đa phải là số không âm");
      }
      priceFilter.$lte = maxVal;
    }

    if (minVal !== null && maxVal !== null && minVal > maxVal) {
      throw createHttpError(400, "Giá tối thiểu không được lớn hơn giá tối đa");
    }

    filter.price = priceFilter;
  }

  const keyword = typeof query.q === "string" ? query.q.trim() : "";
  if (keyword) {
    const safeRegex = new RegExp(escapeRegex(keyword), "i");
    filter.$or = [{ roomNumber: safeRegex }, { description: safeRegex }];
  }

  const [totalItems, statusBuckets] = await Promise.all([
    Room.countDocuments(filter),
    Room.aggregate([
      { $match: { buildingId: { $in: ownerBuildingIds } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ]);

  const totalPages = totalItems > 0 ? Math.ceil(totalItems / limit) : 0;
  const safePage = totalPages > 0 ? Math.min(page, totalPages) : 1;
  const skip = (safePage - 1) * limit;

  const rooms = await Room.find(filter)
    .populate("buildingId", "name address electricityPrice waterPrice isActive")
    .sort(sortSpec)
    .skip(skip)
    .limit(limit)
    .lean();

  const summary = {
    total: 0,
    available: 0,
    occupied: 0,
    maintenance: 0,
  };

  for (const bucket of statusBuckets) {
    summary.total += bucket.count;
    if (Object.prototype.hasOwnProperty.call(summary, bucket._id)) {
      summary[bucket._id] = bucket.count;
    }
  }

  return {
    rooms,
    pagination: {
      page: safePage,
      limit,
      totalItems,
      totalPages,
    },
    summary,
  };
};

const getOwnerRoomById = async (ownerId, roomId) => {
  const room = await findOwnedRoomOrThrow(roomId, ownerId);
  const hasActiveContract = Boolean(
    await Contract.exists({ roomId: room._id, status: "active" })
  );

  return {
    ...room.toObject(),
    hasActiveContract,
  };
};

const createOwnerRoom = async (ownerId, rawBody) => {
  const data = validateRoomPayload(rawBody, { isUpdate: false });
  await verifyBuildingOwnership(data.buildingId, ownerId);

  const duplicated = await Room.exists({
    buildingId: data.buildingId,
    roomNumber: data.roomNumber,
  });

  if (duplicated) {
    throw createHttpError(
      409,
      `Phòng "${data.roomNumber}" đã tồn tại trong dãy trọ này`
    );
  }

  if (data.initialMeterReading && Room.schema.path("lastMeterReading")) {
    data.lastMeterReading = { ...data.initialMeterReading };
  }

  try {
    const created = await Room.create(data);
    await created.populate(
      "buildingId",
      "name address electricityPrice waterPrice isActive"
    );
    return created.toObject();
  } catch (error) {
    if (error.code === 11000) {
      throw createHttpError(
        409,
        `Phòng "${data.roomNumber}" đã tồn tại trong dãy trọ này`
      );
    }
    throw error;
  }
};

const updateOwnerRoom = async (ownerId, roomId, rawBody) => {
  const data = validateRoomPayload(rawBody, { isUpdate: true });
  const room = await findOwnedRoomOrThrow(roomId, ownerId);

  const hasActiveContract = Boolean(
    await Contract.exists({ roomId: room._id, status: "active" })
  );

  if (data.status !== undefined) {
    if (
      (room.status === "occupied" || hasActiveContract) &&
      data.status !== "occupied"
    ) {
      throw createHttpError(
        409,
        "Không thể đổi trạng thái phòng đang có hợp đồng hiệu lực; hãy kết thúc hợp đồng trước"
      );
    }

    if (room.status !== "occupied" && data.status === "occupied") {
      throw createHttpError(
        400,
        "Trạng thái đang thuê được cập nhật tự động bởi hợp đồng, không chỉnh sửa thủ công"
      );
    }
  }

  const currentBuildingId = room.buildingId._id.toString();
  const targetBuildingId = data.buildingId || currentBuildingId;
  const targetRoomNumber = data.roomNumber || room.roomNumber;

  if (targetBuildingId !== currentBuildingId) {
    await verifyBuildingOwnership(targetBuildingId, ownerId);

    const [hasContract, hasInvoice, hasMeter] = await Promise.all([
      Contract.exists({ roomId: room._id }),
      Invoice.exists({ roomId: room._id }),
      MeterReading.exists({ roomId: room._id }),
    ]);

    if (hasContract || hasInvoice || hasMeter) {
      throw createHttpError(
        409,
        "Không thể chuyển dãy trọ cho phòng đã phát sinh hợp đồng, hóa đơn hoặc chỉ số điện nước"
      );
    }
  }

  if (
    targetBuildingId !== currentBuildingId ||
    targetRoomNumber !== room.roomNumber
  ) {
    const duplicated = await Room.exists({
      _id: { $ne: room._id },
      buildingId: targetBuildingId,
      roomNumber: targetRoomNumber,
    });

    if (duplicated) {
      throw createHttpError(
        409,
        `Phòng "${targetRoomNumber}" đã tồn tại trong dãy trọ này`
      );
    }
  }

  Object.assign(room, data);

  try {
    await room.save();
    await room.populate(
      "buildingId",
      "name address electricityPrice waterPrice isActive"
    );
    return {
      ...room.toObject(),
      hasActiveContract,
    };
  } catch (error) {
    if (error.code === 11000) {
      throw createHttpError(
        409,
        `Phòng "${targetRoomNumber}" đã tồn tại trong dãy trọ này`
      );
    }
    throw error;
  }
};

const deleteOwnerRoom = async (ownerId, roomId) => {
  const room = await findOwnedRoomOrThrow(roomId, ownerId);

  if (room.status === "occupied") {
    throw createHttpError(
      409,
      "Không thể xóa phòng đang ở trạng thái đang thuê"
    );
  }

  const [hasContract, hasInvoice, hasMeter, hasMaintenance] = await Promise.all(
    [
      Contract.exists({ roomId: room._id }),
      Invoice.exists({ roomId: room._id }),
      MeterReading.exists({ roomId: room._id }),
      Maintenance.exists({ roomId: room._id }),
    ]
  );

  const blockers = [];
  if (hasContract) blockers.push("hợp đồng");
  if (hasInvoice) blockers.push("hóa đơn");
  if (hasMeter) blockers.push("lịch sử điện nước");
  if (hasMaintenance) blockers.push("yêu cầu sửa chữa");

  if (blockers.length > 0) {
    throw createHttpError(
      409,
      `Không thể xóa phòng vì đã phát sinh ${blockers.join(", ")}`
    );
  }

  await room.deleteOne();
  return { _id: room._id };
};

module.exports = {
  listOwnerRooms,
  getOwnerRoomById,
  createOwnerRoom,
  updateOwnerRoom,
  deleteOwnerRoom,
};