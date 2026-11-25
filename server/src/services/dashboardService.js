const mongoose = require("mongoose");
const Building = require("../models/Building");
const Room = require("../models/Room");
const Contract = require("../models/Contract");
const Invoice = require("../models/Invoice");
const Maintenance = require("../models/Maintenance");

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const createHttpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const isValidObjectId = (id) =>
  typeof id === "string" &&
  OBJECT_ID_REGEX.test(id) &&
  mongoose.Types.ObjectId.isValid(id);

const parseYear = (rawYear) => {
  const currentYear = new Date().getFullYear();
  if (rawYear === undefined || rawYear === null || rawYear === "") {
    return currentYear;
  }
  const year = Number(rawYear);
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw createHttpError(400, "Tham số năm thống kê không hợp lệ");
  }
  return year;
};

const getOwnerDashboardStats = async (ownerId, query = {}) => {
  const selectedYear = parseYear(query.year);

  const buildingFilter = { ownerId };
  if (query.buildingId) {
    if (!isValidObjectId(query.buildingId)) {
      throw createHttpError(400, "Mã dãy trọ không hợp lệ");
    }

    const targetBuilding = await Building.findById(query.buildingId).lean();
    if (!targetBuilding) {
      throw createHttpError(404, "Không tìm thấy dãy trọ");
    }
    if (targetBuilding.ownerId.toString() !== ownerId.toString()) {
      throw createHttpError(403, "Bạn không có quyền xem thống kê dãy trọ này");
    }

    buildingFilter._id = new mongoose.Types.ObjectId(query.buildingId);
  }

  const buildings = await Building.find(buildingFilter)
    .select("_id name address isActive")
    .sort({ createdAt: -1 })
    .lean();

  const buildingIds = buildings.map((b) => b._id);

  const emptyMonthlyRevenue = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    paidRevenue: 0,
    unpaidAmount: 0,
    overdueAmount: 0,
    totalBilled: 0,
    invoiceCount: 0,
  }));

  if (buildingIds.length === 0) {
    return {
      year: selectedYear,
      buildingId: query.buildingId || null,
      overview: {
        totalBuildings: 0,
        activeBuildings: 0,
        totalRooms: 0,
        availableRooms: 0,
        occupiedRooms: 0,
        maintenanceRooms: 0,
        occupancyRate: 0,
        activeContracts: 0,
        pendingContracts: 0,
        pendingMaintenance: 0,
        processingMaintenance: 0,
        paidRevenueAllTime: 0,
        paidRevenueYear: 0,
        unpaidDebt: 0,
        overdueDebt: 0,
        unpaidInvoiceCount: 0,
        overdueInvoiceCount: 0,
      },
      monthlyRevenue: emptyMonthlyRevenue,
      recentUnpaidInvoices: [],
      expiringContracts: [],
    };
  }

  const rooms = await Room.find({ buildingId: { $in: buildingIds } })
    .select("_id status")
    .lean();
  const roomIds = rooms.map((r) => r._id);

  if (roomIds.length === 0) {
    return {
      year: selectedYear,
      buildingId: query.buildingId || null,
      overview: {
        totalBuildings: buildings.length,
        activeBuildings: buildings.filter((b) => b.isActive).length,
        totalRooms: 0,
        availableRooms: 0,
        occupiedRooms: 0,
        maintenanceRooms: 0,
        occupancyRate: 0,
        activeContracts: 0,
        pendingContracts: 0,
        pendingMaintenance: 0,
        processingMaintenance: 0,
        paidRevenueAllTime: 0,
        paidRevenueYear: 0,
        unpaidDebt: 0,
        overdueDebt: 0,
        unpaidInvoiceCount: 0,
        overdueInvoiceCount: 0,
      },
      monthlyRevenue: emptyMonthlyRevenue,
      recentUnpaidInvoices: [],
      expiringContracts: [],
    };
  }

  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const [
    roomStatsAgg,
    contractStatsAgg,
    maintenanceStatsAgg,
    invoiceOverallAgg,
    invoiceMonthlyAgg,
    recentUnpaidInvoices,
    expiringContracts,
  ] = await Promise.all([
    Room.aggregate([
      { $match: { buildingId: { $in: buildingIds } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),

    Contract.aggregate([
      { $match: { roomId: { $in: roomIds } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),

    Maintenance.aggregate([
      { $match: { roomId: { $in: roomIds } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),

    Invoice.aggregate([
      { $match: { roomId: { $in: roomIds } } },
      {
        $group: {
          _id: "$status",
          totalAmount: { $sum: "$totalAmount" },
          count: { $sum: 1 },
        },
      },
    ]),

    Invoice.aggregate([
      {
        $match: {
          roomId: { $in: roomIds },
          year: selectedYear,
        },
      },
      {
        $group: {
          _id: { month: "$month", status: "$status" },
          totalAmount: { $sum: "$totalAmount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.month": 1 } },
    ]),

    Invoice.find({
      roomId: { $in: roomIds },
      status: { $in: ["unpaid", "overdue"] },
    })
      .populate({
        path: "roomId",
        select: "roomNumber buildingId",
        populate: { path: "buildingId", select: "name" },
      })
      .populate("tenantId", "fullName phone email")
      .sort({ dueDate: 1, createdAt: -1 })
      .limit(5)
      .lean(),

    Contract.find({
      roomId: { $in: roomIds },
      status: "active",
      endDate: { $gte: now, $lte: in30Days },
    })
      .populate({
        path: "roomId",
        select: "roomNumber buildingId",
        populate: { path: "buildingId", select: "name" },
      })
      .populate("tenantId", "fullName phone email")
      .sort({ endDate: 1 })
      .limit(5)
      .lean(),
  ]);

  const roomCounts = { available: 0, occupied: 0, maintenance: 0 };
  for (const item of roomStatsAgg) {
    if (Object.prototype.hasOwnProperty.call(roomCounts, item._id)) {
      roomCounts[item._id] = item.count;
    }
  }
  const totalRooms =
    roomCounts.available + roomCounts.occupied + roomCounts.maintenance;
  const occupancyRate =
    totalRooms > 0
      ? Number(((roomCounts.occupied / totalRooms) * 100).toFixed(1))
      : 0;

  const contractCounts = { active: 0, pending: 0 };
  for (const item of contractStatsAgg) {
    if (Object.prototype.hasOwnProperty.call(contractCounts, item._id)) {
      contractCounts[item._id] = item.count;
    }
  }

  const maintenanceCounts = { pending: 0, processing: 0 };
  for (const item of maintenanceStatsAgg) {
    if (Object.prototype.hasOwnProperty.call(maintenanceCounts, item._id)) {
      maintenanceCounts[item._id] = item.count;
    }
  }

  let paidRevenueAllTime = 0;
  let unpaidDebt = 0;
  let overdueDebt = 0;
  let unpaidInvoiceCount = 0;
  let overdueInvoiceCount = 0;

  for (const item of invoiceOverallAgg) {
    if (item._id === "paid") {
      paidRevenueAllTime = item.totalAmount;
    } else if (item._id === "unpaid") {
      unpaidDebt = item.totalAmount;
      unpaidInvoiceCount = item.count;
    } else if (item._id === "overdue") {
      overdueDebt = item.totalAmount;
      overdueInvoiceCount = item.count;
    }
  }

  const monthlyRevenue = emptyMonthlyRevenue.map((m) => ({ ...m }));
  for (const bucket of invoiceMonthlyAgg) {
    const monthIndex = Number(bucket._id?.month) - 1;
    const status = bucket._id?.status;
    if (monthIndex < 0 || monthIndex >= 12) continue;

    const entry = monthlyRevenue[monthIndex];
    entry.invoiceCount += bucket.count;
    entry.totalBilled += bucket.totalAmount;

    if (status === "paid") {
      entry.paidRevenue += bucket.totalAmount;
    } else if (status === "unpaid") {
      entry.unpaidAmount += bucket.totalAmount;
    } else if (status === "overdue") {
      entry.overdueAmount += bucket.totalAmount;
    }
  }

  const paidRevenueYear = monthlyRevenue.reduce(
    (sum, item) => sum + item.paidRevenue,
    0
  );

  return {
    year: selectedYear,
    buildingId: query.buildingId || null,
    overview: {
      totalBuildings: buildings.length,
      activeBuildings: buildings.filter((b) => b.isActive).length,
      totalRooms,
      availableRooms: roomCounts.available,
      occupiedRooms: roomCounts.occupied,
      maintenanceRooms: roomCounts.maintenance,
      occupancyRate,
      activeContracts: contractCounts.active,
      pendingContracts: contractCounts.pending,
      pendingMaintenance: maintenanceCounts.pending,
      processingMaintenance: maintenanceCounts.processing,
      paidRevenueAllTime,
      paidRevenueYear,
      unpaidDebt,
      overdueDebt,
      unpaidInvoiceCount,
      overdueInvoiceCount,
    },
    monthlyRevenue,
    recentUnpaidInvoices,
    expiringContracts,
  };
};

module.exports = {
  getOwnerDashboardStats,
};