const mongoose = require('mongoose');
const Room = require('../models/Room');
const Building = require('../models/Building');
const Contact = require('../models/Contact');

// ===== CHỈNH Ở ĐÂY nếu schema thật khác =====
const BUILDING_OWNER_FIELD = 'ownerId';
const ACTIVE_BUILDING_FILTER = { isActive: true };
// ============================================

const LIMITS = {
  name: { min: 2, max: 100 },
  message: { min: 10, max: 1000 },
};
const PHONE_REGEX = /^(\+84|0)\d{9}$/;

const normalizePhone = (phone) => phone.replace(/[\s.\-]/g, '');

const validateContactInput = (body = {}) => {
  const errors = [];
  const { roomId, name, phone, message } = body;

  if (typeof roomId !== 'string' || !mongoose.isValidObjectId(roomId)) {
    errors.push({ field: 'roomId', message: 'Mã phòng không hợp lệ' });
  }

  // Mỗi field phải là chuỗi: chặn object kiểu { "$ne": null } do client gửi
  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (typeof name !== 'string' || cleanName.length < LIMITS.name.min || cleanName.length > LIMITS.name.max) {
    errors.push({
      field: 'name',
      message: `Họ tên phải từ ${LIMITS.name.min} đến ${LIMITS.name.max} ký tự`,
    });
  }

  const cleanPhone = typeof phone === 'string' ? normalizePhone(phone.trim()) : '';
  if (typeof phone !== 'string' || !PHONE_REGEX.test(cleanPhone)) {
    errors.push({ field: 'phone', message: 'Số điện thoại không hợp lệ (ví dụ 0912345678)' });
  }

  const cleanMessage = typeof message === 'string' ? message.trim() : '';
  if (
    typeof message !== 'string' ||
    cleanMessage.length < LIMITS.message.min ||
    cleanMessage.length > LIMITS.message.max
  ) {
    errors.push({
      field: 'message',
      message: `Nội dung phải từ ${LIMITS.message.min} đến ${LIMITS.message.max} ký tự`,
    });
  }

  return {
    errors,
    value: { roomId, name: cleanName, phone: cleanPhone, message: cleanMessage },
  };
};

// Trả về contact đã tạo, hoặc null nếu phòng không hợp lệ (không tồn tại / đã thuê / dãy ngừng hoạt động)
const createContact = async ({ roomId, name, phone, message }) => {
  const room = await Room.findOne({ _id: roomId, status: 'available' }).select('buildingId').lean();
  if (!room) return null;

  const building = await Building.findOne({ _id: room.buildingId, ...ACTIVE_BUILDING_FILTER })
    .select(BUILDING_OWNER_FIELD)
    .lean();
  const ownerId = building?.[BUILDING_OWNER_FIELD];
  if (!ownerId) return null;

  // ownerId do server xác định, không bao giờ lấy từ client
  const contact = await Contact.create({ roomId, ownerId, name, phone, message });
  return contact;
};

module.exports = { validateContactInput, createContact };