
const mongoose = require("mongoose");
const MeterReading = require("../models/MeterReading");
const Building = require("../models/Building");
const Room = require("../models/Room");
const Invoice = require("../models/Invoice");

const editableFields = [
  "electricityOld",
  "electricityNew",
  "waterOld",
  "waterNew",
  "note",
];

const createError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const isValidId = (id) =>
  typeof id === "string" &&
  /^[a-fA-F0-9]{24}$/.test(id);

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

const validatePeriod = (rawMonth, rawYear) => {
  const month = parseNumber(rawMonth);
  const year = parseNumber(rawYear);

  if (
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12 ||
    !Number.isInteger(year) ||
    year < 2000 ||
    year > 2100
  ) {
    throw createError(
      400,
      "Tháng hoặc năm không hợp lệ"
    );
  }

  return { month, year };
};

const validateReading = (body) => {
  if (!body || typeof body !== "object") {
    throw createError(400, "Dữ liệu không hợp lệ");
  }

  const { month, year } = validatePeriod(
    body.month,
    body.year
  );

  const electricityOld = parseNumber(
    body.electricityOld
  );

  const electricityNew = parseNumber(
    body.electricityNew
  );

  const waterOld = parseNumber(body.waterOld);
  const waterNew = parseNumber(body.waterNew);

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
    throw createError(
      400,
      "Chỉ số điện nước không hợp lệ"
    );
  }

  if (electricityNew < electricityOld) {
    throw createError(
      400,
      "Chỉ số điện mới không được nhỏ hơn chỉ số cũ"
    );
  }

  if (waterNew < waterOld) {
    throw createError(
      400,
      "Chỉ số nước mới không được nhỏ hơn chỉ số cũ"
    );
  }

  if (
    body.note !== undefined &&
    typeof body.note !== "string"
  ) {
    throw createError(400, "Ghi chú không hợp lệ");
  }

  const note = (body.note || "").trim();

  if (note.length > 1000) {
    throw createError(
      400,
      "Ghi chú không được vượt quá 1000 ký tự"
    );
  }

  return {
    month,
    year,
    electricityOld,
    electricityNew,
    waterOld,
    waterNew,
    note,
  };
};

const getOwnedRoom = async (
  roomId,
  ownerId,
  session
) => {
  const buildingIds = await Building.distinct(
    "_id",
    {
      ownerId,
      isActive: true,
    }
  ).session(session);

  const room = await Room.findOneAndUpdate(
    {
      _id: roomId,
      buildingId: { $in: buildingIds },
    },
    {
      $inc: { __v: 1 },
    },
    {
      session,
      returnDocument: "after",
      timestamps: false,
    }
  ).lean();

  if (!room) {
    throw createError(
      404,
      "Không tìm thấy phòng thuộc quyền quản lý"
    );
  }

  return room;
};

const validateConsistency = async (
  room,
  data,
  session
) => {
  const roomId = room._id;
  const { month, year } = data;

  const invoice = await Invoice.exists({
    roomId,
    month,
    year,
  }).session(session);

  if (invoice) {
    throw createError(
      409,
      `Phòng ${room.roomNumber} đã được lập hóa đơn trong kỳ ${month}/${year}`
    );
  }

  const previous = await MeterReading.findOne({
    roomId,
    $or: [
      { year: { $lt: year } },
      {
        year,
        month: { $lt: month },
      },
    ],
  })
    .sort({ year: -1, month: -1 })
    .session(session)
    .lean();

  if (previous) {
    if (
      data.electricityOld !== previous.electricityNew
    ) {
      throw createError(
        409,
        `Phòng ${room.roomNumber}: Chỉ số điện cũ phải bằng ${previous.electricityNew} của kỳ ${previous.month}/${previous.year}`
      );
    }

    if (data.waterOld !== previous.waterNew) {
      throw createError(
        409,
        `Phòng ${room.roomNumber}: Chỉ số nước cũ phải bằng ${previous.waterNew} của kỳ ${previous.month}/${previous.year}`
      );
    }
  }

  const next = await MeterReading.findOne({
    roomId,
    $or: [
      { year: { $gt: year } },
      {
        year,
        month: { $gt: month },
      },
    ],
  })
    .sort({ year: 1, month: 1 })
    .session(session)
    .lean();

  if (next) {
    if (
      data.electricityNew !== next.electricityOld
    ) {
      throw createError(
        409,
        `Phòng ${room.roomNumber}: Chỉ số điện mới phải bằng ${next.electricityOld} của kỳ ${next.month}/${next.year}`
      );
    }

    if (data.waterNew !== next.waterOld) {
      throw createError(
        409,
        `Phòng ${room.roomNumber}: Chỉ số nước mới phải bằng ${next.waterOld} của kỳ ${next.month}/${next.year}`
      );
    }
  }
};

const getReadingDetail = async (
  id,
  session
) => {
  const reading = await MeterReading.findById(id)
    .populate({
      path: "roomId",
      select:
        "roomNumber floor area price status buildingId",
      populate: {
        path: "buildingId",
        select:
          "name address electricityPrice waterPrice",
      },
    })
    .session(session)
    .lean();

  if (!reading) {
    throw createError(
      404,
      "Không tìm thấy chỉ số điện nước"
    );
  }

  return {
    ...reading,
    electricityUsage:
      reading.electricityNew -
      reading.electricityOld,

    waterUsage:
      reading.waterNew -
      reading.waterOld,
  };
};

const withTransaction = async (handler) => {
  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      result = await handler(session);
    });

    return result;
  } finally {
    await session.endSession();
  }
};

const handleError = (res, error) => {
  if (error.status) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message:
        "Phòng đã có chỉ số điện nước trong kỳ này",
    });
  }

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      success: false,
      message: "Dữ liệu điện nước không hợp lệ",
    });
  }

  console.error(error.message);

  return res.status(500).json({
    success: false,
    message: "Không thể xử lý chỉ số điện nước",
  });
};

const createMeterReading = async (req, res) => {
  try {
    const body = req.body || {};
    const { roomId } = body;

    if (!isValidId(roomId)) {
      throw createError(
        400,
        "ID phòng không hợp lệ"
      );
    }

    const data = validateReading(body);

    const result = await withTransaction(
      async (session) => {
        const room = await getOwnedRoom(
          roomId,
          req.user._id,
          session
        );

        const existing = await MeterReading.exists({
          roomId: room._id,
          month: data.month,
          year: data.year,
        }).session(session);

        if (existing) {
          throw createError(
            409,
            "Phòng đã có chỉ số điện nước trong kỳ này"
          );
        }

        await validateConsistency(
          room,
          data,
          session
        );

        const [reading] = await MeterReading.create(
          [
            {
              roomId: room._id,
              ...data,
            },
          ],
          { session }
        );

        return getReadingDetail(
          reading._id,
          session
        );
      }
    );

    return res.status(201).json({
      success: true,
      message: "Tạo chỉ số điện nước thành công",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateMeterReading = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (!isValidId(id)) {
      throw createError(
        400,
        "ID chỉ số điện nước không hợp lệ"
      );
    }

    const keys = Object.keys(body);

    if (
      keys.length === 0 ||
      keys.some(
        (key) => !editableFields.includes(key)
      )
    ) {
      throw createError(
        400,
        "Trường cập nhật không hợp lệ"
      );
    }

    const result = await withTransaction(
      async (session) => {
        const original = await MeterReading.findById(
          id
        )
          .session(session)
          .lean();

        if (!original) {
          throw createError(
            404,
            "Không tìm thấy chỉ số điện nước"
          );
        }

        const room = await getOwnedRoom(
          original.roomId,
          req.user._id,
          session
        );

        const reading = await MeterReading.findOne({
          _id: id,
          roomId: room._id,
        }).session(session);

        if (!reading) {
          throw createError(
            404,
            "Không tìm thấy chỉ số điện nước"
          );
        }

        const data = validateReading({
          ...reading.toObject(),
          ...body,
        });

        await validateConsistency(
          room,
          data,
          session
        );

        for (const field of editableFields) {
          reading[field] = data[field];
        }

        await reading.save({ session });

        return getReadingDetail(id, session);
      }
    );

    return res.status(200).json({
      success: true,
      message: "Cập nhật chỉ số điện nước thành công",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const bulkSaveMeterReadings = async (req, res) => {
  try {
    const body = req.body || {};

    const { month, year } = validatePeriod(
      body.month,
      body.year
    );

    const { readings } = body;

    if (
      !Array.isArray(readings) ||
      readings.length < 1 ||
      readings.length > 200
    ) {
      throw createError(
        400,
        "Danh sách phải có từ 1 đến 200 phòng"
      );
    }

    const uniqueIds = new Set();

    const validated = readings.map((item, index) => {
      if (
        !item ||
        !isValidId(item.roomId)
      ) {
        throw createError(
          400,
          `Dòng ${index + 1}: ID phòng không hợp lệ`
        );
      }

      const roomId = item.roomId.toLowerCase();

      if (uniqueIds.has(roomId)) {
        throw createError(
          400,
          `Dòng ${index + 1}: Phòng bị trùng`
        );
      }

      uniqueIds.add(roomId);

      return {
        roomId,
        ...validateReading({
          ...item,
          month,
          year,
        }),
      };
    });

    const ordered = [...validated].sort((a, b) =>
      a.roomId.localeCompare(b.roomId)
    );

    const result = await withTransaction(
      async (session) => {
        const rooms = new Map();

        for (const item of ordered) {
          const room = await getOwnedRoom(
            item.roomId,
            req.user._id,
            session
          );

          rooms.set(item.roomId, room);
        }

        const operations = [];

        for (const item of ordered) {
          const room = rooms.get(item.roomId);

          await validateConsistency(
            room,
            item,
            session
          );

          operations.push({
            updateOne: {
              filter: {
                roomId: room._id,
                month,
                year,
              },

              update: {
                $set: {
                  electricityOld:
                    item.electricityOld,

                  electricityNew:
                    item.electricityNew,

                  waterOld: item.waterOld,
                  waterNew: item.waterNew,
                  note: item.note,
                },

                $setOnInsert: {
                  roomId: room._id,
                  month,
                  year,
                },
              },

              upsert: true,
            },
          });
        }

        const writeResult =
          await MeterReading.bulkWrite(
            operations,
            {
              session,
              ordered: true,
            }
          );

        const created =
          writeResult.upsertedCount;

        return {
          month,
          year,
          total: validated.length,
          created,
          updated: writeResult.matchedCount,

          totalElectricityUsage: validated.reduce(
            (sum, item) =>
              sum +
              item.electricityNew -
              item.electricityOld,
            0
          ),

          totalWaterUsage: validated.reduce(
            (sum, item) =>
              sum +
              item.waterNew -
              item.waterOld,
            0
          ),
        };
      }
    );

    return res.status(200).json({
      success: true,
      message:
        "Lưu chỉ số điện nước hàng loạt thành công",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createMeterReading,
  updateMeterReading,
  bulkSaveMeterReadings,
};
