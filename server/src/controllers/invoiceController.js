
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

const getOwnerContractIds = async (ownerId) =>
  Contract.distinct("_id", { ownerId });

const populateInvoice = (query) =>
  query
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
      select: "roomNumber floor area price buildingId",
      populate: {
        path: "buildingId",
        select:
          "name address electricityPrice waterPrice",
      },
    });

const formatInvoice = (invoice, now) => {
  const status =
    invoice.status !== "paid" &&
    new Date(invoice.dueDate) < now
      ? "overdue"
      : invoice.status === "paid"
        ? "paid"
        : "unpaid";

  return {
    ...invoice,
    status,
  };
};

const getInvoices = async (req, res) => {
  try {
    const {
      month,
      year,
      status,
      roomId,
      tenantId,
      contractId,
    } = req.query;

    const contractIds = await getOwnerContractIds(
      req.user._id
    );

    const filter = {
      contractId: { $in: contractIds },
    };

    if (month !== undefined) {
      const value = Number(month);

      if (
        typeof month !== "string" ||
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
      const value = Number(year);

      if (
        typeof year !== "string" ||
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

    if (roomId !== undefined) {
      if (!isValidId(roomId)) {
        return sendError(
          res,
          400,
          "ID phòng không hợp lệ"
        );
      }

      filter.roomId = roomId;
    }

    if (tenantId !== undefined) {
      if (!isValidId(tenantId)) {
        return sendError(
          res,
          400,
          "ID người thuê không hợp lệ"
        );
      }

      filter.tenantId = tenantId;
    }

    if (contractId !== undefined) {
      if (!isValidId(contractId)) {
        return sendError(
          res,
          400,
          "ID hợp đồng không hợp lệ"
        );
      }

      const owned = contractIds.some(
        (id) =>
          id.toString() === contractId.toLowerCase()
      );

      if (!owned) {
        return sendError(
          res,
          404,
          "Không tìm thấy hợp đồng"
        );
      }

      filter.contractId = contractId;
    }

    const now = new Date();

    if (status !== undefined) {
      if (
        !["all", "unpaid", "paid", "overdue"].includes(
          status
        )
      ) {
        return sendError(
          res,
          400,
          "Trạng thái hóa đơn không hợp lệ"
        );
      }

      if (status === "paid") {
        filter.status = "paid";
      }

      if (status === "unpaid") {
        filter.status = { $ne: "paid" };
        filter.dueDate = { $gte: now };
      }

      if (status === "overdue") {
        filter.status = { $ne: "paid" };
        filter.dueDate = { $lt: now };
      }
    }

    const invoices = await populateInvoice(
      Invoice.find(filter)
    )
      .sort({
        year: -1,
        month: -1,
        createdAt: -1,
      })
      .lean();

    return res.status(200).json({
      success: true,
      message: "Lấy danh sách hóa đơn thành công",
      data: invoices.map((invoice) =>
        formatInvoice(invoice, now)
      ),
    });
  } catch (error) {
    console.error(error.message);

    return sendError(
      res,
      500,
      "Không thể lấy danh sách hóa đơn"
    );
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;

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

    const contractIds = await getOwnerContractIds(
      req.user._id
    );

    const invoice = await populateInvoice(
      Invoice.findOne({
        _id: id,
        contractId: { $in: contractIds },
      })
    ).lean();

    if (!invoice) {
      return sendError(
        res,
        404,
        "Không tìm thấy hóa đơn"
      );
    }

    return res.status(200).json({
      success: true,
      message: "Lấy chi tiết hóa đơn thành công",
      data: formatInvoice(invoice, new Date()),
    });
  } catch (error) {
    console.error(error.message);

    return sendError(
      res,
      500,
      "Không thể lấy chi tiết hóa đơn"
    );
  }
};

module.exports = {
  getInvoices,
  getInvoiceById,
};
