
const mongoose = require("mongoose");
const Invoice = require("../models/Invoice");
const Contract = require("../models/Contract");

const isValidId = (id) =>
  typeof id === "string" &&
  /^[a-fA-F0-9]{24}$/.test(id);

const sendError = (res, status, message) =>
  res.status(status).json({
    success: false,
    message,
  });

const updateInvoicePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    if (
      !isValidId(id) ||
      !mongoose.isValidObjectId(id)
    ) {
      return sendError(
        res,
        400,
        "ID hóa đơn không hợp lệ"
      );
    }

    if (
      Object.keys(body).some(
        (key) => key !== "status"
      )
    ) {
      return sendError(
        res,
        400,
        "Không được thay đổi thông tin hoặc số tiền hóa đơn"
      );
    }

    if (body.status !== "paid") {
      return sendError(
        res,
        400,
        "Chỉ hỗ trợ xác nhận hóa đơn đã thanh toán"
      );
    }

    const contractIds = await Contract.distinct(
      "_id",
      {
        ownerId: req.user._id,
      }
    );

    const filter = {
      _id: id,
      contractId: { $in: contractIds },
    };

    const existing = await Invoice.findOne(
      filter
    ).lean();

    if (!existing) {
      return sendError(
        res,
        404,
        "Không tìm thấy hóa đơn"
      );
    }

    if (existing.status === "paid") {
      return sendError(
        res,
        409,
        "Hóa đơn đã được thanh toán trước đó"
      );
    }

    const invoice = await Invoice.findOneAndUpdate(
      {
        ...filter,
        status: {
          $in: ["unpaid", "overdue"],
        },
      },
      {
        $set: {
          status: "paid",
          paidAt: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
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
      .lean();

    if (!invoice) {
      return sendError(
        res,
        409,
        "Hóa đơn đã được xử lý. Vui lòng tải lại dữ liệu"
      );
    }

    return res.status(200).json({
      success: true,
      message: "Xác nhận thanh toán thành công",
      data: invoice,
    });
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return sendError(
        res,
        400,
        "Dữ liệu thanh toán không hợp lệ"
      );
    }

    console.error(error.message);

    return sendError(
      res,
      500,
      "Không thể xác nhận thanh toán"
    );
  }
};

module.exports = {
  updateInvoicePayment,
};
