const mongoose = require("mongoose");
const Invoice = require("../models/Invoice");
const MeterReading = require("../models/MeterReading");

const validStatuses = ["unpaid", "paid", "overdue"];

const resolveStatus = (invoice, now) => {
  if (invoice.status === "paid") {
    return "paid";
  }

  return new Date(invoice.dueDate) < now
    ? "overdue"
    : "unpaid";
};

const populateRoom = (query) =>
  query.populate({
    path: "roomId",
    select: "roomNumber buildingId",
    populate: {
      path: "buildingId",
      select: "name address",
    },
  });

const calculateUnitPrice = (amount, usage) => {
  if (
    !Number.isFinite(amount) ||
    !Number.isFinite(usage) ||
    usage <= 0 ||
    amount < 0
  ) {
    return undefined;
  }

  return amount / usage;
};

const getInvoices = async (req, res, next) => {
  try {
    const { month, year, status } = req.query;

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Tham số phân trang không hợp lệ",
      });
    }

    const filter = {
      tenantId: req.user._id,
    };

    if (month !== undefined && month !== "") {
      const value = Number(month);

      if (
        !Number.isInteger(value) ||
        value < 1 ||
        value > 12
      ) {
        return res.status(400).json({
          success: false,
          message: "Tháng không hợp lệ",
        });
      }

      filter.month = value;
    }

    if (year !== undefined && year !== "") {
      const value = Number(year);

      if (
        !Number.isInteger(value) ||
        value < 2000 ||
        value > 2100
      ) {
        return res.status(400).json({
          success: false,
          message: "Năm không hợp lệ",
        });
      }

      filter.year = value;
    }

    const now = new Date();

    if (status && status !== "all") {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Trạng thái không hợp lệ",
        });
      }

      if (status === "paid") {
        filter.status = "paid";
      } else {
        filter.status = {
          $in: ["unpaid", "overdue"],
        };

        filter.dueDate =
          status === "overdue"
            ? { $lt: now }
            : { $gte: now };
      }
    }

    const [invoices, total] = await Promise.all([
      populateRoom(Invoice.find(filter))
        .sort({
          year: -1,
          month: -1,
          createdAt: -1,
          _id: -1,
        })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Invoice.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Lấy danh sách hóa đơn thành công",
      data: invoices.map((invoice) => ({
        ...invoice,
        status: resolveStatus(invoice, now),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return next(error);
  }
};

const getInvoiceById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (
      !/^[a-fA-F0-9]{24}$/.test(id) ||
      !mongoose.isValidObjectId(id)
    ) {
      return res.status(400).json({
        success: false,
        message: "ID hóa đơn không hợp lệ",
      });
    }

    const invoice = await populateRoom(
      Invoice.findOne({
        _id: id,
        tenantId: req.user._id,
      })
    ).lean();

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy hóa đơn",
      });
    }

    const reading = invoice.roomId?._id
      ? await MeterReading.findOne({
          roomId: invoice.roomId._id,
          month: invoice.month,
          year: invoice.year,
        }).lean()
      : null;

    const electricityUsage = reading
      ? reading.electricityNew - reading.electricityOld
      : undefined;

    const waterUsage = reading
      ? reading.waterNew - reading.waterOld
      : undefined;

    const electricityUnitPrice = calculateUnitPrice(
      invoice.electricityFee,
      electricityUsage
    );

    const waterUnitPrice = calculateUnitPrice(
      invoice.waterFee,
      waterUsage
    );

    return res.status(200).json({
      success: true,
      message: "Lấy chi tiết hóa đơn thành công",
      data: {
        ...invoice,
        status: resolveStatus(invoice, new Date()),

        electricity: {
          oldReading: reading?.electricityOld,
          newReading: reading?.electricityNew,
          usage: electricityUsage,
          unitPrice: electricityUnitPrice,
          amount: invoice.electricityFee,
        },

        water: {
          oldReading: reading?.waterOld,
          newReading: reading?.waterNew,
          usage: waterUsage,
          unitPrice: waterUnitPrice,
          amount: invoice.waterFee,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getInvoices,
  getInvoiceById,
};