const Room = require('../models/Room');
const Building = require('../models/Building');

// ===== CHỈNH Ở ĐÂY nếu schema thật khác =====
const ACTIVE_BUILDING_FILTER = { isActive: true };
const PUBLIC_ROOM_FIELDS =
  'buildingId roomNumber price area floor maxOccupants description images';
const PUBLIC_BUILDING_FIELDS = 'name address';
// ============================================

const DEFAULT_LIMIT = 9;
const MAX_LIMIT = 50;

// Escape ký tự đặc biệt để người dùng gõ "a.b" không bị hiểu là regex
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseNonNegativeNumber = (value, field, errors) => {
  if (value === undefined || value === '') return undefined;
  const number = typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isFinite(number) || number < 0) {
    errors.push({ field, message: `${field} phải là số không âm` });
    return undefined;
  }
  return number;
};

const parseListQuery = (query) => {
  const errors = [];

  const minPrice = parseNonNegativeNumber(query.minPrice, 'minPrice', errors);
  const maxPrice = parseNonNegativeNumber(query.maxPrice, 'maxPrice', errors);
  const minArea = parseNonNegativeNumber(query.minArea, 'minArea', errors);
  const maxArea = parseNonNegativeNumber(query.maxArea, 'maxArea', errors);

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    errors.push({ field: 'minPrice', message: 'minPrice không được lớn hơn maxPrice' });
  }
  if (minArea !== undefined && maxArea !== undefined && minArea > maxArea) {
    errors.push({ field: 'minArea', message: 'minArea không được lớn hơn maxArea' });
  }

  let q;
  if (query.q !== undefined) {
    if (typeof query.q !== 'string') {
      errors.push({ field: 'q', message: 'q phải là chuỗi' });
    } else if (query.q.trim().length > 50) {
      errors.push({ field: 'q', message: 'q tối đa 50 ký tự' });
    } else {
      q = query.q.trim() || undefined;
    }
  }

  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? DEFAULT_LIMIT : Number(query.limit);
  if (!Number.isInteger(page) || page < 1) {
    errors.push({ field: 'page', message: 'page phải là số nguyên >= 1' });
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    errors.push({ field: 'limit', message: `limit phải từ 1 đến ${MAX_LIMIT}` });
  }

  return { errors, params: { q, minPrice, maxPrice, minArea, maxArea, page, limit } };
};

// Chỉ phòng "available" thuộc dãy đang hoạt động
const buildBaseFilter = async () => {
  const buildingIds = await Building.distinct('_id', ACTIVE_BUILDING_FILTER);
  return { status: 'available', buildingId: { $in: buildingIds } };
};

const addRange = (filter, field, min, max) => {
  if (min === undefined && max === undefined) return;
  filter[field] = {
    ...(min !== undefined && { $gte: min }),
    ...(max !== undefined && { $lte: max }),
  };
};

const listPublicRooms = async ({ q, minPrice, maxPrice, minArea, maxArea, page, limit }) => {
  const filter = await buildBaseFilter();

  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ roomNumber: regex }, { description: regex }];
  }
  addRange(filter, 'price', minPrice, maxPrice);
  addRange(filter, 'area', minArea, maxArea);

  const [items, total] = await Promise.all([
    Room.find(filter)
      .select(PUBLIC_ROOM_FIELDS)
      .populate('buildingId', PUBLIC_BUILDING_FIELDS)
      .sort({ price: 1, _id: 1 }) // _id làm tie-breaker để phân trang ổn định
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Room.countDocuments(filter),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const getPublicRoomById = async (id) => {
  const baseFilter = await buildBaseFilter();
  return Room.findOne({ ...baseFilter, _id: id })
    .select(PUBLIC_ROOM_FIELDS)
    .populate('buildingId', PUBLIC_BUILDING_FIELDS)
    .lean();
};

module.exports = { parseListQuery, listPublicRooms, getPublicRoomById };