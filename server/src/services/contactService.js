
const mongoose = require("mongoose");
const Room = require("../models/Room");
const Building = require("../models/Building");
const Contact = require("../models/Contact");

const CONTACT_STATUSES = [
  "new",
  "contacted",
  "closed",
];

const LIMITS = {
  name: { min: 2, max: 100 },
  message: { min: 10, max: 1000 },
};

const PHONE_REGEX = /^(\+84|0)\d{9}$/;

const normalizePhone = (phone) =>
  phone.replace(/[\s.-]/g, "");

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validateContactInput = (body = {}) => {
  const errors = [];

  const { roomId, name, phone, message } =
    body || {};

  if (
    typeof roomId !== "string" ||
    !mongoose.isValidObjectId(roomId)
  ) {
    errors.push({
      field: "roomId",
      message: "Mã phòng không hợp lệ",
    });
  }

  const cleanName =
    typeof name === "string" ? name.trim() : "";

  if (
    typeof name !== "string" ||
    cleanName.length < LIMITS.name.min ||
    cleanName.length > LIMITS.name.max
  ) {
    errors.push({
      field: "name",
      message: "Họ tên phải từ 2 đến 100 ký tự",
    });
  }

  const cleanPhone =
    typeof phone === "string"
      ? normalizePhone(phone.trim())
      : "";

  if (!PHONE_REGEX.test(cleanPhone)) {
    errors.push({
      field: "phone",
      message: "Số điện thoại không hợp lệ",
    });
  }

  const cleanMessage =
    typeof message === "string"
      ? message.trim()
      : "";

  if (
    typeof message !== "string" ||
    cleanMessage.length < LIMITS.message.min ||
    cleanMessage.length > LIMITS.message.max
  ) {
    errors.push({
      field: "message",
      message: "Nội dung phải từ 10 đến 1000 ký tự",
    });
  }

  return {
    errors,
    value: {
      roomId,
      name: cleanName,
      phone: cleanPhone,
      message: cleanMessage,
    },
  };
};

const createContact = async ({
  roomId,
  name,
  phone,
  message,
}) => {
  const room = await Room.findOne({
    _id: roomId,
    status: "available",
  })
    .select("buildingId")
    .lean();

  if (!room) return null;

  const building = await Building.findOne({
    _id: room.buildingId,
    isActive: true,
  })
    .select("ownerId")
    .lean();

  if (!building?.ownerId) return null;

  return Contact.create({
    roomId,
    ownerId: building.ownerId,
    name,
    phone,
    message,
    status: "new",
  });
};

const parseOwnerContactQuery = (query = {}) => {
  const errors = [];

  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 10);
  const status = query.status ?? "";
  const search = query.search ?? query.keyword ?? "";

  if (
    !Number.isSafeInteger(page) ||
    page < 1
  ) {
    errors.push({
      field: "page",
      message: "Trang không hợp lệ",
    });
  }

  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    errors.push({
      field: "limit",
      message: "Số lượng không hợp lệ",
    });
  }

  if (
    status !== "" &&
    status !== "all" &&
    !CONTACT_STATUSES.includes(status)
  ) {
    errors.push({
      field: "status",
      message: "Trạng thái không hợp lệ",
    });
  }

  if (
    typeof search !== "string" ||
    search.length > 100
  ) {
    errors.push({
      field: "search",
      message: "Từ khóa không hợp lệ",
    });
  }

  const roomId = query.roomId;

  if (
    roomId &&
    (
      typeof roomId !== "string" ||
      !mongoose.isValidObjectId(roomId)
    )
  ) {
    errors.push({
      field: "roomId",
      message: "Mã phòng không hợp lệ",
    });
  }

  return {
    errors,
    params: {
      page,
      limit,
      status,
      search:
        typeof search === "string"
          ? search.trim()
          : "",
      roomId,
    },
  };
};

const populateContact = (query) =>
  query.populate({
    path: "tenantId",
    select: "fullName email",
  }).populate({
    path: "roomId",
    select: "roomNumber buildingId price status",
    populate: {
      path: "buildingId",
      select: "name address",
    },
  });

const listOwnerContacts = async (
  ownerId,
  params
) => {
  const {
    page = 1,
    limit = 10,
    status,
    search,
    roomId,
  } = params;

  const filter = {
    ownerId,
  };

  if (status && status !== "all") {
    filter.status = status;
  }

  if (roomId) {
    filter.roomId = roomId;
  }

  if (search) {
    const regex = new RegExp(
      escapeRegex(search),
      "i"
    );

    filter.$or = [
      { name: regex },
      { phone: regex },
      { message: regex },
    ];
  }

  const [items, total] = await Promise.all([
    populateContact(Contact.find(filter))
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Contact.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const updateContactStatus = async (
  ownerId,
  contactId,
  status
) => {
  if (!CONTACT_STATUSES.includes(status)) {
    return null;
  }

  return populateContact(
    Contact.findOneAndUpdate(
      {
        _id: contactId,
        ownerId,
      },
      {
        $set: {
          status,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    )
  ).lean();
};

const deleteOwnerContact = async (
  ownerId,
  contactId
) =>
  Contact.findOneAndDelete({
    _id: contactId,
    ownerId,
  });

module.exports = {
  CONTACT_STATUSES,
  validateContactInput,
  createContact,
  parseOwnerContactQuery,
  listOwnerContacts,
  updateContactStatus,
  deleteOwnerContact,
};
