
const Contract = require("../models/Contract");
const Room = require("../models/Room");
const Invoice = require("../models/Invoice");
const Maintenance = require("../models/Maintenance");
const User = require("../models/User");

const TENANT_FIELD = "tenantId";
const ACTIVE_CONTRACT_STATUS = "active";

const CONTRACT_FIELDS =
  "roomId tenantId startDate endDate deposit monthlyRent rentPrice status createdAt";

const ROOM_FIELDS =
  "buildingId roomNumber price area floor maxOccupants description images status";

const BUILDING_FIELDS =
  "name address electricityPrice waterPrice serviceFee";

const PROFILE_FIELDS =
  "fullName email phone role createdAt";

const EDITABLE_PROFILE_FIELDS = [
  "fullName",
  "phone",
];

const UNPAID_INVOICE_STATUSES = [
  "unpaid",
  "overdue",
];

const OPEN_REQUEST_STATUSES = [
  "pending",
  "processing",
];

const PHONE_REGEX = /^(\+84|0)\d{9}$/;

const findActiveContract = (userId) =>
  Contract.findOne({
    [TENANT_FIELD]: userId,
    status: ACTIVE_CONTRACT_STATUS,
  })
    .select(CONTRACT_FIELDS)
    .sort({ createdAt: -1 })
    .lean();

const findRoomOfContract = (contract) =>
  Room.findById(contract.roomId)
    .select(ROOM_FIELDS)
    .populate("buildingId", BUILDING_FIELDS)
    .lean();

const getTenantContract = (userId) =>
  findActiveContract(userId);

const getTenantRoom = async (userId) => {
  const contract = await findActiveContract(userId);

  if (!contract) {
    return null;
  }

  return findRoomOfContract(contract);
};

const getTenantDashboard = async (userId) => {
  const contract = await findActiveContract(userId);

  const openRequests =
    await Maintenance.countDocuments({
      tenantId: userId,
      status: {
        $in: OPEN_REQUEST_STATUSES,
      },
    });

  const unpaidInvoices = await Invoice.find({
    tenantId: userId,
    status: {
      $in: UNPAID_INVOICE_STATUSES,
    },
  })
    .select("totalAmount")
    .lean();

  const unpaid = {
    count: unpaidInvoices.length,

    totalAmount: unpaidInvoices.reduce(
      (sum, invoice) =>
        sum + (invoice.totalAmount || 0),
      0
    ),
  };

  if (!contract) {
    return {
      room: null,
      contract: null,
      monthlyRent: null,
      unpaidInvoices: unpaid,
      openRequests,
    };
  }

  const room = await findRoomOfContract(contract);

  return {
    room,
    contract,

    monthlyRent:
      contract.monthlyRent ??
      contract.rentPrice ??
      room?.price ??
      null,

    unpaidInvoices: unpaid,
    openRequests,
  };
};

const getProfile = (userId) =>
  User.findById(userId)
    .select(PROFILE_FIELDS)
    .lean();

const validateProfileUpdate = (body = {}) => {
  const errors = [];
  const updates = {};

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      errors: [
        {
          field: "body",
          message: "Dữ liệu không hợp lệ",
        },
      ],
      updates,
    };
  }

  EDITABLE_PROFILE_FIELDS.forEach((field) => {
    if (body[field] === undefined) {
      return;
    }

    const value = body[field];

    if (typeof value !== "string") {
      errors.push({
        field,
        message: `${field} phải là chuỗi`,
      });

      return;
    }

    const clean = value.trim();

    if (field === "phone") {
      const phone = clean.replace(/[\s.\-]/g, "");

      if (!PHONE_REGEX.test(phone)) {
        errors.push({
          field,
          message:
            "Số điện thoại không hợp lệ (ví dụ 0912345678)",
        });
      } else {
        updates[field] = phone;
      }
    } else if (
      clean.length < 2 ||
      clean.length > 100
    ) {
      errors.push({
        field,
        message:
          `${field} phải từ 2 đến 100 ký tự`,
      });
    } else {
      updates[field] = clean;
    }
  });

  if (
    errors.length === 0 &&
    Object.keys(updates).length === 0
  ) {
    errors.push({
      field: "body",
      message: "Không có trường hợp lệ để cập nhật",
    });
  }

  return {
    errors,
    updates,
  };
};

const updateProfile = (userId, updates) =>
  User.findByIdAndUpdate(
    userId,
    { $set: updates },
    {
      returnDocument: "after",
      runValidators: true,
    }
  )
    .select(PROFILE_FIELDS)
    .lean();

module.exports = {
  findActiveContract,
  getTenantContract,
  getTenantRoom,
  getTenantDashboard,
  getProfile,
  validateProfileUpdate,
  updateProfile,
};
