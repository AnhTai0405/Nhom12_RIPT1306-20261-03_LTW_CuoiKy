
const mongoose = require("mongoose");
const MeterReading = require("../models/MeterReading");
const Building = require("../models/Building");
const Room = require("../models/Room");

const isValidId = (id) =>
  typeof id === "string" &&
  /^[a-fA-F0-9]{24}$/.test(id);

const sendError = (res, status, message) =>
  res.status(status).json({
    success: false,
    message,
  });

const getOwnerRoomIds = async (ownerId) => {
  const buildingIds = await Building.distinct(
    "_id",
    { ownerId }
  );

  return Room.distinct("_id", {
    buildingId: { $in: buildingIds },
  });
};

const getOwnerRoom = async (roomId, ownerId) => {
  const buildingIds = await Building.distinct(
    "_id",
    { ownerId }
  );

  return Room.findOne({
    _id: roomId,
    buildingId: { $in: buildingIds },
  });
};

const parseNumber = (value) => {
  if (
    typeof value !== "number" &&
    typeof value !== "string"
  ) {
    return NaN;
  }

  if (String(value).trim() === "") {
    return NaN;
  }

  return Number(value);
};

const isValidPeriod = (month, year) =>
  Number.isInteger(month) &&
  month >= 1 &&
  month <= 12 &&
  Number.isInteger(year) &&
  year >= 2000 &&
  year <= 2100;

const validateReading = (body) => {
  const month = parseNumber(body.month);
  const year = parseNumber(body.year);

  const electricityOld = parseNumber(
    body.electricityOld
  );

  const electricityNew = parseNumber(
    body.electricityNew
  );

  const waterOld = parseNumber(body.waterOld);
  const waterNew = parseNumber(body.waterNew);

  if (!isValidPeriod(month, year)) {
    return {
      error: "Tháng hoặc năm không hợp lệ",
    };
  }

  const numbers = [
    electricityOld,
    electricityNew,
    waterOld,
    waterNew,
  ];

  if (
    numbers.some(
      (value) =>
        !Number.isFinite(value) ||
        value < 0 ||
        value > Number.MAX_SAFE_INTEGER
    )
  ) {
    return {
      error: "Chỉ số điện nước không hợp lệ",
    };
  }

  if (electricityNew < electricityOld) {
    return {
      error:
        "Chỉ số điện mới không được nhỏ hơn chỉ số cũ",
    };
  }

  if (waterNew < waterOld) {
    return {
      error:
        "Chỉ số nước mới không được nhỏ hơn chỉ số cũ",
    };
  }

  if (
    body.note !== undefined &&
    typeof body.note !== "string"
  ) {
    return {
      error: "Ghi chú không hợp lệ",
    };
  }

  const note = (body.note || "").trim();

  if (note.length > 1000) {
    return {
      error: "Ghi chú không được vượt quá 1000 ký tự",
    };
  }

  return {
    data: {
      month,
      year,
      electricityOld,
      electricityNew,
      waterOld,
      waterNew,
      note,
    },
  };
};

const populateRoom = (query) =>
  query.populate({
    path: "roomId",
    select:
      "roomNumber floor area price status buildingId",
    populate: {
      path: "buildingId",
      select:
        "name address electricityPrice waterPrice",
    },
  });

const formatReading = (reading) => {
  const data =
    typeof reading.toObject === "function"
      ? reading.toObject()
      : reading;

  return {
    ...data,
    electricityUsage:
      data.electricityNew - data.electricityOld,
    waterUsage:
      data.waterNew - data.waterOld,
  };
};

const handleError = (res, error) => {
  console.error(error.message);

  if (error.code === 11000) {
    return sendError(
      res,
      409,
      "Phòng đã có chỉ số điện nước trong kỳ này"
    );
  }

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return sendError(
      res,
      400,
      "Dữ liệu điện nước không hợp lệ"
    );
  }

  return sendError(
    res,
    500,
    "Không thể xử lý chỉ số điện nước"
  );
};

const getMeterReadings = async (req, res) => {
  try {
    const ownerId = req.user._id;

    const {
      roomId,
      buildingId,
      month,
      year,
    } = req.query;

    const roomIds = await getOwnerRoomIds(ownerId);

    const filter = {
      roomId: { $in: roomIds },
    };

    if (buildingId !== undefined) {
      if (!isValidId(buildingId)) {
        return sendError(
          res,
          400,
          "ID dãy trọ không hợp lệ"
        );
      }

      const building = await Building.findOne({
        _id: buildingId,
        ownerId,
      });

      if (!building) {
        return sendError(
          res,
          404,
          "Không tìm thấy dãy trọ"
        );
      }

      const buildingRooms = await Room.distinct(
        "_id",
        { buildingId }
      );

      filter.roomId = {
        $in: buildingRooms,
      };
    }

    if (roomId !== undefined) {
      if (!isValidId(roomId)) {
        return sendError(
          res,
          400,
          "ID phòng không hợp lệ"
        );
      }

      const room = await getOwnerRoom(
        roomId,
        ownerId
      );

      if (!room) {
        return sendError(
          res,
          404,
          "Không tìm thấy phòng trọ"
        );
      }

      if (
        buildingId &&
        room.buildingId.toString() !== buildingId
      ) {
        return sendError(
          res,
          400,
          "Phòng không thuộc dãy trọ đã chọn"
        );
      }

      filter.roomId = room._id;
    }

    if (month !== undefined) {
      const value = parseNumber(month);

      if (
        !Number.isInteger(value) ||
        value < 1 ||
        value > 12
      ) {
        return sendError(
          res,
          400,
          "Tháng không hợp lệ"
        );
      }

      filter.month = value;
    }

    if (year !== undefined) {
      const value = parseNumber(year);

      if (
        !Number.isInteger(value) ||
        value < 2000 ||
        value > 2100
      ) {
        return sendError(
          res,
          400,
          "Năm không hợp lệ"
        );
      }

      filter.year = value;
    }

    const readings = await populateRoom(
      MeterReading.find(filter)
    )
      .sort({
        year: -1,
        month: -1,
        createdAt: -1,
      })
      .lean();

    return res.status(200).json({
      success: true,
      message:
        "Lấy danh sách chỉ số điện nước thành công",
      data: readings.map(formatReading),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getMeterReadingById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(
        res,
        400,
        "ID chỉ số điện nước không hợp lệ"
      );
    }

    const roomIds = await getOwnerRoomIds(
      req.user._id
    );

    const reading = await populateRoom(
      MeterReading.findOne({
        _id: id,
        roomId: { $in: roomIds },
      })
    ).lean();

    if (!reading) {
      return sendError(
        res,
        404,
        "Không tìm thấy chỉ số điện nước"
      );
    }

    return res.status(200).json({
      success: true,
      message:
        "Lấy chi tiết chỉ số điện nước thành công",
      data: formatReading(reading),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getMeterReadingOptions = async (req, res) => {
  try {
    const now = new Date();

    const month = parseNumber(
      req.query.month ?? now.getMonth() + 1
    );

    const year = parseNumber(
      req.query.year ?? now.getFullYear()
    );

    if (!isValidPeriod(month, year)) {
      return sendError(
        res,
        400,
        "Tháng hoặc năm không hợp lệ"
      );
    }

    const buildings = await Building.find({
      ownerId: req.user._id,
      isActive: true,
    })
      .select(
        "name address electricityPrice waterPrice"
      )
      .sort({ name: 1 })
      .lean();

    const buildingIds = buildings.map(
      (item) => item._id
    );

    const rooms = await Room.find({
      buildingId: { $in: buildingIds },
    })
      .populate({
        path: "buildingId",
        select:
          "name address electricityPrice waterPrice",
      })
      .sort({ roomNumber: 1 })
      .lean();

    const roomIds = rooms.map((room) => room._id);

    const currentReadings = await MeterReading.find({
      roomId: { $in: roomIds },
      month,
      year,
    }).lean();

    const previousReadings =
      await MeterReading.aggregate([
        {
          $match: {
            roomId: { $in: roomIds },
            $or: [
              { year: { $lt: year } },
              {
                year,
                month: { $lt: month },
              },
            ],
          },
        },
        {
          $sort: {
            year: -1,
            month: -1,
          },
        },
        {
          $group: {
            _id: "$roomId",
            reading: { $first: "$$ROOT" },
          },
        },
      ]);

    const currentMap = new Map(
      currentReadings.map((reading) => [
        reading.roomId.toString(),
        reading,
      ])
    );

    const previousMap = new Map(
      previousReadings.map((item) => [
        item._id.toString(),
        item.reading,
      ])
    );

    const result = rooms.map((room) => {
      const id = room._id.toString();

      const current = currentMap.get(id);
      const previous = previousMap.get(id);

      return {
        ...room,
        hasReading: Boolean(current),
        currentReading: current
          ? formatReading(current)
          : null,
        previousReading: previous
          ? formatReading(previous)
          : null,
        electricityOld:
          current?.electricityOld ??
          previous?.electricityNew ??
          null,
        waterOld:
          current?.waterOld ??
          previous?.waterNew ??
          null,
      };
    });

    return res.status(200).json({
      success: true,
      message:
        "Lấy dữ liệu nhập chỉ số thành công",
      data: {
        month,
        year,
        buildings,
        rooms: result,
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const createMeterReading = async (req, res) => {
  try {
    const { roomId } = req.body;

    if (!isValidId(roomId)) {
      return sendError(
        res,
        400,
        "ID phòng không hợp lệ"
      );
    }

    const validation = validateReading(req.body);

    if (validation.error) {
      return sendError(
        res,
        400,
        validation.error
      );
    }

    const room = await getOwnerRoom(
      roomId,
      req.user._id
    );

    if (!room) {
      return sendError(
        res,
        404,
        "Không tìm thấy phòng trọ"
      );
    }

    const existing = await MeterReading.exists({
      roomId,
      month: validation.data.month,
      year: validation.data.year,
    });

    if (existing) {
      return sendError(
        res,
        409,
        "Phòng đã có chỉ số điện nước trong kỳ này"
      );
    }

    const reading = await MeterReading.create({
      roomId: room._id,
      ...validation.data,
    });

    const result = await populateRoom(
      MeterReading.findById(reading._id)
    ).lean();

    return res.status(201).json({
      success: true,
      message:
        "Tạo chỉ số điện nước thành công",
      data: formatReading(result),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateMeterReading = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return sendError(
        res,
        400,
        "ID chỉ số điện nước không hợp lệ"
      );
    }

    const roomIds = await getOwnerRoomIds(
      req.user._id
    );

    const reading = await MeterReading.findOne({
      _id: id,
      roomId: { $in: roomIds },
    });

    if (!reading) {
      return sendError(
        res,
        404,
        "Không tìm thấy chỉ số điện nước"
      );
    }

    const allowedFields = [
      "electricityOld",
      "electricityNew",
      "waterOld",
      "waterNew",
      "note",
    ];

    const keys = Object.keys(req.body);

    if (
      keys.length === 0 ||
      keys.some(
        (key) => !allowedFields.includes(key)
      )
    ) {
      return sendError(
        res,
        400,
        "Trường cập nhật không hợp lệ"
      );
    }

    const validation = validateReading({
      month: reading.month,
      year: reading.year,
      electricityOld: reading.electricityOld,
      electricityNew: reading.electricityNew,
      waterOld: reading.waterOld,
      waterNew: reading.waterNew,
      note: reading.note,
      ...req.body,
    });

    if (validation.error) {
      return sendError(
        res,
        400,
        validation.error
      );
    }

    for (const key of allowedFields) {
      if (keys.includes(key)) {
        reading[key] = validation.data[key];
      }
    }

    await reading.save();

    const result = await populateRoom(
      MeterReading.findById(reading._id)
    ).lean();

    return res.status(200).json({
      success: true,
      message:
        "Cập nhật chỉ số điện nước thành công",
      data: formatReading(result),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getMeterReadings,
  getMeterReadingById,
  getMeterReadingOptions,
  createMeterReading,
  updateMeterReading,
};
