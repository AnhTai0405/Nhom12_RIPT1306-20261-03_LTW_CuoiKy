
const mongoose = require("mongoose");
const MeterReading = require("../models/MeterReading");
const Building = require("../models/Building");
const Room = require("../models/Room");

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

const createError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const bulkSaveMeterReadings = async (req, res) => {
  let session;

  try {
    const {
      month: rawMonth,
      year: rawYear,
      readings,
    } = req.body || {};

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

    if (
      !Array.isArray(readings) ||
      readings.length === 0 ||
      readings.length > 200
    ) {
      throw createError(
        400,
        "Danh sách phải có từ 1 đến 200 phòng"
      );
    }

    const roomIds = new Set();

    const validated = readings.map((item, index) => {
      const row = index + 1;

      if (
        !item ||
        typeof item !== "object" ||
        !isValidId(item.roomId)
      ) {
        throw createError(
          400,
          `Dòng ${row}: ID phòng không hợp lệ`
        );
      }

      const roomId = item.roomId.toLowerCase();

      if (roomIds.has(roomId)) {
        throw createError(
          400,
          `Dòng ${row}: Phòng bị trùng trong danh sách`
        );
      }

      roomIds.add(roomId);

      const electricityOld = parseNumber(
        item.electricityOld
      );

      const electricityNew = parseNumber(
        item.electricityNew
      );

      const waterOld = parseNumber(item.waterOld);
      const waterNew = parseNumber(item.waterNew);

      const values = [
        electricityOld,
        electricityNew,
        waterOld,
        waterNew,
      ];

      if (
        values.some(
          (value) =>
            !Number.isFinite(value) ||
            value < 0 ||
            value > Number.MAX_SAFE_INTEGER
        )
      ) {
        throw createError(
          400,
          `Dòng ${row}: Chỉ số không hợp lệ`
        );
      }

      if (electricityNew < electricityOld) {
        throw createError(
          400,
          `Dòng ${row}: Chỉ số điện mới nhỏ hơn chỉ số cũ`
        );
      }

      if (waterNew < waterOld) {
        throw createError(
          400,
          `Dòng ${row}: Chỉ số nước mới nhỏ hơn chỉ số cũ`
        );
      }

      if (
        item.note !== undefined &&
        typeof item.note !== "string"
      ) {
        throw createError(
          400,
          `Dòng ${row}: Ghi chú không hợp lệ`
        );
      }

      const note = (item.note || "").trim();

      if (note.length > 1000) {
        throw createError(
          400,
          `Dòng ${row}: Ghi chú quá dài`
        );
      }

      return {
        roomId,
        month,
        year,
        electricityOld,
        electricityNew,
        waterOld,
        waterNew,
        note,
      };
    });

    session = await mongoose.startSession();

    let summary;

    await session.withTransaction(async () => {
      const buildingIds = await Building.distinct(
        "_id",
        {
          ownerId: req.user._id,
          isActive: true,
        }
      ).session(session);

      const allowedRooms = await Room.find({
        _id: { $in: [...roomIds] },
        buildingId: { $in: buildingIds },
      })
        .select("_id")
        .session(session)
        .lean();

      if (allowedRooms.length !== roomIds.size) {
        throw createError(
          404,
          "Có phòng không tồn tại hoặc không thuộc quyền quản lý"
        );
      }

      const existingReadings = await MeterReading.find({
        roomId: { $in: [...roomIds] },
        month,
        year,
      })
        .session(session)
        .lean();

      const existingMap = new Map(
        existingReadings.map((item) => [
          item.roomId.toString(),
          item,
        ])
      );

      const operations = validated.map((item) => ({
        updateOne: {
          filter: {
            roomId: item.roomId,
            month,
            year,
          },
          update: {
            $set: {
              electricityOld: item.electricityOld,
              electricityNew: item.electricityNew,
              waterOld: item.waterOld,
              waterNew: item.waterNew,
              note: item.note,
            },
            $setOnInsert: {
              roomId: item.roomId,
              month,
              year,
            },
          },
          upsert: true,
        },
      }));

      await MeterReading.bulkWrite(operations, {
        session,
        ordered: true,
      });

      const created = validated.filter(
        (item) => !existingMap.has(item.roomId)
      ).length;

      summary = {
        month,
        year,
        total: validated.length,
        created,
        updated: validated.length - created,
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
    });

    return res.status(200).json({
      success: true,
      message: "Lưu chỉ số điện nước hàng loạt thành công",
      data: summary,
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Dữ liệu bị trùng. Vui lòng tải lại và thử lại",
      });
    }

    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Không thể lưu chỉ số điện nước hàng loạt",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  bulkSaveMeterReadings,
};
