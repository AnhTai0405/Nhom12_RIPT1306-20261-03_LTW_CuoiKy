
const mongoose = require("mongoose");
const Invoice = require("../models/Invoice");
const Contract = require("../models/Contract");
const MeterReading = require("../models/MeterReading");
const Room = require("../models/Room");
const Building = require("../models/Building");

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

const getPeriodRange = (month, year) => {
  const offset = 7 * 60 * 60 * 1000;

  return {
    start: new Date(
      Date.UTC(year, month - 1, 1) - offset
    ),
    end: new Date(
      Date.UTC(year, month, 1) - offset
    ),
  };
};

const getContractFilter = (
  ownerId,
  month,
  year
) => {
  const { start, end } = getPeriodRange(
    month,
    year
  );

  return {
    ownerId,
    status: {
      $in: ["active", "expired"],
    },
    startDate: { $lt: end },
    endDate: { $gte: start },
  };
};

const validateDueDate = (value, month, year) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw createError(
      400,
      "Hạn thanh toán phải có định dạng YYYY-MM-DD"
    );
  }

  const dateCheck = new Date(
    `${value}T00:00:00.000Z`
  );

  if (
    Number.isNaN(dateCheck.getTime()) ||
    dateCheck.toISOString().slice(0, 10) !== value
  ) {
    throw createError(
      400,
      "Hạn thanh toán không hợp lệ"
    );
  }

  const dueDate = new Date(
    `${value}T23:59:59.999+07:00`
  );

  const { start } = getPeriodRange(month, year);

  if (dueDate < start) {
    throw createError(
      400,
      "Hạn thanh toán không được trước kỳ hóa đơn"
    );
  }

  return dueDate;
};

const calculateFees = (
  contract,
  building,
  reading,
  otherFee = 0
) => {
  const roomFee = contract.monthlyRent;

  const electricityUsage =
    reading.electricityNew -
    reading.electricityOld;

  const waterUsage =
    reading.waterNew -
    reading.waterOld;

  const electricityPrice =
    building.electricityPrice;

  const waterPrice = building.waterPrice;

  const values = [
    roomFee,
    electricityUsage,
    waterUsage,
    electricityPrice,
    waterPrice,
    otherFee,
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
      "Dữ liệu tính tiền hóa đơn không hợp lệ"
    );
  }

  const electricityFee = Math.round(
    electricityUsage * electricityPrice
  );

  const waterFee = Math.round(
    waterUsage * waterPrice
  );

  const totalAmount =
    roomFee +
    electricityFee +
    waterFee +
    otherFee;

  if (
    ![
      roomFee,
      electricityFee,
      waterFee,
      otherFee,
      totalAmount,
    ].every(
      (value) =>
        Number.isSafeInteger(value) &&
        value >= 0
    )
  ) {
    throw createError(
      400,
      "Số tiền hóa đơn không hợp lệ"
    );
  }

  return {
    roomFee,
    electricityUsage,
    waterUsage,
    electricityPrice,
    waterPrice,
    electricityFee,
    waterFee,
    otherFee,
    totalAmount,
  };
};

const handleError = (res, error) => {
  if (
    Number.isInteger(error.status) &&
    error.status >= 400 &&
    error.status < 500
  ) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Hóa đơn đã tồn tại trong kỳ này",
    });
  }

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      success: false,
      message: "Dữ liệu hóa đơn không hợp lệ",
    });
  }

  console.error(error.message);

  return res.status(500).json({
    success: false,
    message: "Không thể xử lý hóa đơn",
  });
};

const getInvoiceOptions = async (req, res) => {
  try {
    const now = new Date(
      Date.now() + 7 * 60 * 60 * 1000
    );

    const { month, year } = validatePeriod(
      req.query.month ?? now.getUTCMonth() + 1,
      req.query.year ?? now.getUTCFullYear()
    );

    const ownerId = req.user._id;

    const buildings = await Building.find({
      ownerId,
      isActive: true,
    })
      .select(
        "name address electricityPrice waterPrice"
      )
      .sort({ name: 1 })
      .lean();

    const buildingIds = buildings.map(
      (building) => building._id
    );

    const rooms = await Room.find({
      buildingId: { $in: buildingIds },
    }).lean();

    const roomIds = rooms.map(
      (room) => room._id
    );

    const contracts = await Contract.find({
      ...getContractFilter(
        ownerId,
        month,
        year
      ),
      roomId: { $in: roomIds },
    })
      .populate({
        path: "tenantId",
        select: "fullName email phone",
      })
      .sort({ createdAt: -1 })
      .lean();

    const readings = await MeterReading.find({
      roomId: { $in: roomIds },
      month,
      year,
    }).lean();

    const invoices = await Invoice.find({
      roomId: { $in: roomIds },
      month,
      year,
    })
      .select("_id contractId roomId")
      .lean();

    const buildingMap = new Map(
      buildings.map((building) => [
        building._id.toString(),
        building,
      ])
    );

    const roomMap = new Map(
      rooms.map((room) => [
        room._id.toString(),
        room,
      ])
    );

    const readingMap = new Map(
      readings.map((reading) => [
        reading.roomId.toString(),
        reading,
      ])
    );

    const invoiceMap = new Map(
      invoices.map((invoice) => [
        invoice.roomId.toString(),
        invoice,
      ])
    );

    const options = contracts.map((contract) => {
      const roomKey = contract.roomId.toString();

      const room = roomMap.get(roomKey);

      const building = buildingMap.get(
        room.buildingId.toString()
      );

      const reading = readingMap.get(roomKey);
      const invoice = invoiceMap.get(roomKey);

      let fees = null;
      let reason = "";

      if (invoice) {
        reason = "Phòng đã có hóa đơn trong kỳ";
      } else if (!reading) {
        reason = "Chưa nhập chỉ số điện nước";
      } else if (!contract.tenantId) {
        reason = "Không tìm thấy người thuê";
      } else {
        try {
          fees = calculateFees(
            contract,
            building,
            reading
          );
        } catch {
          reason = "Dữ liệu tính tiền không hợp lệ";
        }
      }

      return {
        ...contract,

        roomId: {
          ...room,
          buildingId: building,
        },

        hasReading: Boolean(reading),
        hasInvoice: Boolean(invoice),

        invoiceId: invoice?._id ?? null,

        reading: reading || null,

        canCreate:
          Boolean(reading) &&
          !invoice &&
          Boolean(contract.tenantId) &&
          Boolean(fees),

        reason,
        fees,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Lấy dữ liệu tạo hóa đơn thành công",
      data: {
        month,
        year,
        buildings,
        contracts: options,
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const createInvoice = async (req, res) => {
  let session;

  try {
    const body = req.body || {};

    const allowedFields = [
      "contractId",
      "month",
      "year",
      "otherFee",
      "dueDate",
      "note",
    ];

    if (
      Object.keys(body).some(
        (key) => !allowedFields.includes(key)
      )
    ) {
      throw createError(
        400,
        "Trường dữ liệu hóa đơn không hợp lệ"
      );
    }

    const { contractId } = body;

    if (!isValidId(contractId)) {
      throw createError(
        400,
        "ID hợp đồng không hợp lệ"
      );
    }

    const { month, year } = validatePeriod(
      body.month,
      body.year
    );

    const otherFee = parseNumber(
      body.otherFee ?? 0
    );

    if (
      !Number.isSafeInteger(otherFee) ||
      otherFee < 0
    ) {
      throw createError(
        400,
        "Phụ phí không hợp lệ"
      );
    }

    const dueDate = validateDueDate(
      body.dueDate,
      month,
      year
    );

    if (
      body.note !== undefined &&
      typeof body.note !== "string"
    ) {
      throw createError(
        400,
        "Ghi chú không hợp lệ"
      );
    }

    const note = (body.note || "").trim();

    if (note.length > 1000) {
      throw createError(
        400,
        "Ghi chú không được vượt quá 1000 ký tự"
      );
    }

    const ownerId = req.user._id;

    session = await mongoose.startSession();

    let result;

    await session.withTransaction(async () => {
      const contract = await Contract.findOne({
        _id: contractId,
        ownerId,
      })
        .session(session)
        .lean();

      if (!contract) {
        throw createError(
          404,
          "Không tìm thấy hợp đồng"
        );
      }

      const eligible = await Contract.exists({
        _id: contractId,
        ...getContractFilter(
          ownerId,
          month,
          year
        ),
      }).session(session);

      if (!eligible) {
        throw createError(
          409,
          "Hợp đồng không có hiệu lực trong kỳ lập hóa đơn"
        );
      }

      const buildingIds = await Building.distinct(
        "_id",
        {
          ownerId,
          isActive: true,
        }
      ).session(session);

      const room = await Room.findOneAndUpdate(
        {
          _id: contract.roomId,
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

      const building = await Building.findOne({
        _id: room.buildingId,
        ownerId,
        isActive: true,
      })
        .session(session)
        .lean();

      if (!building) {
        throw createError(
          404,
          "Không tìm thấy dãy trọ"
        );
      }

      const existing = await Invoice.exists({
        month,
        year,
        $or: [
          { contractId: contract._id },
          { roomId: room._id },
        ],
      }).session(session);

      if (existing) {
        throw createError(
          409,
          "Phòng hoặc hợp đồng đã có hóa đơn trong kỳ này"
        );
      }

      const reading = await MeterReading.findOne({
        roomId: room._id,
        month,
        year,
      })
        .session(session)
        .lean();

      if (!reading) {
        throw createError(
          409,
          "Phòng chưa có chỉ số điện nước trong kỳ"
        );
      }

      const fees = calculateFees(
        contract,
        building,
        reading,
        otherFee
      );

      const status =
        dueDate < new Date()
          ? "overdue"
          : "unpaid";

      const [invoice] = await Invoice.create(
        [
          {
            contractId: contract._id,
            roomId: room._id,
            tenantId: contract.tenantId,

            month,
            year,

            roomFee: fees.roomFee,
            electricityFee: fees.electricityFee,
            waterFee: fees.waterFee,
            otherFee: fees.otherFee,
            totalAmount: fees.totalAmount,

            dueDate,
            paidAt: null,
            status,
            note,
          },
        ],
        { session }
      );

      const detail = await Invoice.findById(
        invoice._id
      )
        .populate({
          path: "contractId",
          select:
            "startDate endDate monthlyRent deposit status",
        })
        .populate({
          path: "tenantId",
          select: "fullName email phone",
        })
        .populate({
          path: "roomId",
          select:
            "roomNumber floor area price buildingId",
          populate: {
            path: "buildingId",
            select:
              "name address electricityPrice waterPrice",
          },
        })
        .session(session)
        .lean();

      result = {
        ...detail,
        calculation: fees,
      };
    });

    return res.status(201).json({
      success: true,
      message: "Tạo hóa đơn thành công",
      data: result,
    });
  } catch (error) {
    return handleError(res, error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  getInvoiceOptions,
  createInvoice,
};
