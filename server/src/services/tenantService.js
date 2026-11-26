const Contract = require('../models/Contract');
const Room = require('../models/Room');
const Invoice = require('../models/Invoice');
const Maintenance = require('../models/Maintenance');
const User = require('../models/User');

// ===== CHỈNH Ở ĐÂY nếu schema thật khác =====
const TENANT_FIELD = 'tenantId';
const ACTIVE_CONTRACT_STATUS = 'active';
const CONTRACT_FIELDS =
  'roomId tenantId startDate endDate deposit monthlyRent rentPrice status createdAt';
const ROOM_FIELDS = 'buildingId roomNumber price area floor maxOccupants description images status';
const BUILDING_FIELDS = 'name address electricityPrice waterPrice serviceFee';
const PROFILE_FIELDS = 'fullName email phone role createdAt';
const EDITABLE_PROFILE_FIELDS = ['fullName', 'phone'];
const UNPAID_INVOICE_STATUSES = ['unpaid', 'overdue'];
const OPEN_REQUEST_STATUSES = ['pending', 'processing'];
const MAINTENANCE_TENANT_FIELD = 'tenantId';
const buildInvoiceFilter = (contract) => ({
  roomId: contract.roomId,
  status: { $in: UNPAID_INVOICE_STATUSES },
});
// ============================================

const PHONE_REGEX = /^(\+84|0)\d{9}$/;

const findActiveContract = (userId) =>
  Contract.findOne({ [TENANT_FIELD]: userId, status: ACTIVE_CONTRACT_STATUS })
    .select(CONTRACT_FIELDS)
    .sort({ createdAt: -1 })
    .lean();

const findRoomOfContract = (contract) =>
  Room.findById(contract.roomId)
    .select(ROOM_FIELDS)
    .populate('buildingId', BUILDING_FIELDS)
    .lean();

const getTenantContract = (userId) => findActiveContract(userId);

const getTenantRoom = async (userId) => {
  const contract = await findActiveContract(userId);
  if (!contract) return null;
  return findRoomOfContract(contract);
};

const getTenantDashboard = async (userId) => {
  const contract = await findActiveContract(userId);
  const openRequests = await Maintenance.countDocuments({
    [MAINTENANCE_TENANT_FIELD]: userId,
    status: { $in: OPEN_REQUEST_STATUSES },
  });

  if (!contract) {
    return {
      room: null,
      contract: null,
      monthlyRent: null,
      unpaidInvoices: { count: 0, totalAmount: 0 },
      openRequests,
    };
  }

  const [room, unpaid] = await Promise.all([
    findRoomOfContract(contract),
    Invoice.aggregate([
      { $match: buildInvoiceFilter(contract) },
      { $group: { _id: null, count: { $sum: 1 }, totalAmount: { $sum: '$totalAmount' } } },
    ]),
  ]);

  return {
    room,
    contract,
    // Nếu Contract của nhóm có giá thuê riêng thì ưu tiên giá đó
    monthlyRent: contract.monthlyRent ?? contract.rentPrice ?? room?.price ?? null,
    unpaidInvoices: { count: unpaid[0]?.count ?? 0, totalAmount: unpaid[0]?.totalAmount ?? 0 },
    openRequests,
  };
};

const getProfile = (userId) => User.findById(userId).select(PROFILE_FIELDS).lean();

// Chỉ lấy các field được phép sửa; mọi field khác trong body bị bỏ qua
const validateProfileUpdate = (body = {}) => {
  const errors = [];
  const updates = {};

  EDITABLE_PROFILE_FIELDS.forEach((field) => {
    if (body[field] === undefined) return;
    const value = body[field];

    if (typeof value !== 'string') {
      errors.push({ field, message: `${field} phải là chuỗi` });
      return;
    }

    const clean = value.trim();
    if (field === 'phone') {
      const phone = clean.replace(/[\s.\-]/g, '');
      if (!PHONE_REGEX.test(phone)) {
        errors.push({ field, message: 'Số điện thoại không hợp lệ (ví dụ 0912345678)' });
      } else {
        updates[field] = phone;
      }
    } else if (clean.length < 2 || clean.length > 100) {
      errors.push({ field, message: `${field} phải từ 2 đến 100 ký tự` });
    } else {
      updates[field] = clean;
    }
  });

  if (errors.length === 0 && Object.keys(updates).length === 0) {
    errors.push({ field: 'body', message: 'Không có trường hợp lệ để cập nhật' });
  }

  return { errors, updates };
};

const updateProfile = (userId, updates) =>
  User.findByIdAndUpdate(userId, updates, { new: true, runValidators: true })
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