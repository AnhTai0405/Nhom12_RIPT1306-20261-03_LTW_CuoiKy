const mongoose = require("mongoose");
const Maintenance = require("../models/Maintenance");
const Room = require("../models/Room");
const Building = require("../models/Building");
const { findActiveContract } = require("./tenantService");
const {
  toStoredImage,
  uploadImages,
  deleteByPublicIds,
  deleteStoredImages,
} = require("./imageService");

const TENANT_FIELD = "tenantId";
const BUILDING_OWNER_FIELD = "ownerId";
const NOTE_FIELD = "note";

const PRIORITIES = ["low", "medium", "high"];
const DEFAULT_PRIORITY = "medium";

const STATUSES = [
  "pending",
  "processing",
  "completed",
  "rejected",
];

const ALLOWED_TRANSITIONS = {
  pending: ["processing"],
  processing: ["completed"],
};

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

const LIMITS = {
  title: { min: 5, max: 100 },
  description: { min: 10, max: 1000 },
  note: { max: 500 },
};

const TENANT_POPULATE = {
  path: "roomId",
  select: "roomNumber",
};

const OWNER_POPULATE = [
  {
    path: "roomId",
    select: "roomNumber buildingId",
    populate: {
      path: "buildingId",
      select: "name",
    },
  },
  {
    path: TENANT_FIELD,
    select: "fullName phone",
  },
];

const validateCreateInput = (body = {}) => {
  const errors = [];
  const { roomId, title, description, priority } = body;

  const cleanTitle =
    typeof title === "string" ? title.trim() : "";

  if (
    cleanTitle.length < LIMITS.title.min ||
    cleanTitle.length > LIMITS.title.max
  ) {
    errors.push({
      field: "title",
      message: `Tiêu đề phải từ ${LIMITS.title.min} đến ${LIMITS.title.max} ký tự`,
    });
  }

  const cleanDescription =
    typeof description === "string"
      ? description.trim()
      : "";

  if (
    cleanDescription.length < LIMITS.description.min ||
    cleanDescription.length > LIMITS.description.max
  ) {
    errors.push({
      field: "description",
      message: `Mô tả phải từ ${LIMITS.description.min} đến ${LIMITS.description.max} ký tự`,
    });
  }

  let cleanPriority = DEFAULT_PRIORITY;

  if (priority !== undefined) {
    if (
      typeof priority !== "string" ||
      !PRIORITIES.includes(priority)
    ) {
      errors.push({
        field: "priority",
        message: `priority phải là một trong: ${PRIORITIES.join(", ")}`,
      });
    } else {
      cleanPriority = priority;
    }
  }

  if (
    roomId !== undefined &&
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
    value: {
      roomId,
      title: cleanTitle,
      description: cleanDescription,
      priority: cleanPriority,
    },
  };
};

const parseListQuery = (query = {}) => {
  const errors = [];
  let status;
  let priority;

  if (
    query.status !== undefined &&
    query.status !== ""
  ) {
    if (
      typeof query.status !== "string" ||
      !STATUSES.includes(query.status)
    ) {
      errors.push({
        field: "status",
        message: `status phải là một trong: ${STATUSES.join(", ")}`,
      });
    } else {
      status = query.status;
    }
  }

  if (
    query.priority !== undefined &&
    query.priority !== ""
  ) {
    if (
      typeof query.priority !== "string" ||
      !PRIORITIES.includes(query.priority)
    ) {
      errors.push({
        field: "priority",
        message: `priority phải là một trong: ${PRIORITIES.join(", ")}`,
      });
    } else {
      priority = query.priority;
    }
  }

  const page =
    query.page === undefined ? 1 : Number(query.page);

  const limit =
    query.limit === undefined
      ? DEFAULT_LIMIT
      : Number(query.limit);

  if (!Number.isInteger(page) || page < 1) {
    errors.push({
      field: "page",
      message: "page phải là số nguyên >= 1",
    });
  }

  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > MAX_LIMIT
  ) {
    errors.push({
      field: "limit",
      message: `limit phải từ 1 đến ${MAX_LIMIT}`,
    });
  }

  return {
    errors,
    params: { status, priority, page, limit },
  };
};

const validateStatusInput = (body = {}) => {
  const errors = [];
  const { status, note } = body;

  if (
    typeof status !== "string" ||
    !STATUSES.includes(status)
  ) {
    errors.push({
      field: "status",
      message: `status phải là một trong: ${STATUSES.join(", ")}`,
    });
  }

  let cleanNote;

  if (note !== undefined) {
    if (
      typeof note !== "string" ||
      note.trim().length > LIMITS.note.max
    ) {
      errors.push({
        field: "note",
        message: `Ghi chú tối đa ${LIMITS.note.max} ký tự`,
      });
    } else {
      cleanNote = note.trim();
    }
  }

  return {
    errors,
    value: {
      status,
      note: cleanNote,
    },
  };
};

const paginate = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

const createRequest = async (
  userId,
  { roomId, title, description, priority },
  files = []
) => {
  const contract = await findActiveContract(userId);

  if (!contract) {
    return { error: "NO_CONTRACT" };
  }

  const contractRoomId =
    contract.roomId?._id ?? contract.roomId;

  if (
    roomId &&
    String(roomId) !== String(contractRoomId)
  ) {
    return { error: "WRONG_ROOM" };
  }

  let uploaded = [];

  if (files.length > 0) {
    try {
      uploaded = await uploadImages(files);
    } catch (error) {
      console.error(
        "Maintenance upload failed:",
        error.message
      );

      return { error: "UPLOAD_FAILED" };
    }
  }

  try {
    const request = await Maintenance.create({
      roomId: contractRoomId,
      [TENANT_FIELD]: userId,
      title,
      description,
      priority,
      status: "pending",
      images: uploaded.map(toStoredImage),
    });

    return { request };
  } catch (error) {
    await deleteByPublicIds(
      uploaded.map((item) => item.publicId)
    );

    throw error;
  }
};

const listTenantRequests = async (
  userId,
  { status, priority, page, limit }
) => {
  const filter = {
    [TENANT_FIELD]: userId,
    ...(status && { status }),
    ...(priority && { priority }),
  };

  const [items, total] = await Promise.all([
    Maintenance.find(filter)
      .populate(TENANT_POPULATE)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Maintenance.countDocuments(filter),
  ]);

  return {
    items,
    meta: paginate(page, limit, total),
  };
};

const cancelRequest = async (userId, id) => {
  const deleted = await Maintenance.findOneAndDelete({
    _id: id,
    [TENANT_FIELD]: userId,
    status: "pending",
  }).lean();

  if (deleted) {
    await deleteStoredImages(deleted.images || []);

    return { ok: true };
  }

  const exists = await Maintenance.exists({
    _id: id,
    [TENANT_FIELD]: userId,
  });

  return {
    error: exists ? "NOT_PENDING" : "NOT_FOUND",
  };
};

const getOwnerRoomIds = async (ownerId) => {
  const buildingIds = await Building.distinct("_id", {
    [BUILDING_OWNER_FIELD]: ownerId,
  });

  return Room.distinct("_id", {
    buildingId: { $in: buildingIds },
  });
};

const listOwnerRequests = async (
  ownerId,
  { status, priority, page, limit }
) => {
  const roomIds = await getOwnerRoomIds(ownerId);

  const filter = {
    roomId: { $in: roomIds },
    ...(status && { status }),
    ...(priority && { priority }),
  };

  const [items, total] = await Promise.all([
    Maintenance.find(filter)
      .populate(OWNER_POPULATE)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Maintenance.countDocuments(filter),
  ]);

  return {
    items,
    meta: paginate(page, limit, total),
  };
};

const updateRequestStatus = async (
  ownerId,
  id,
  { status, note }
) => {
  const roomIds = await getOwnerRoomIds(ownerId);

  const fromStatuses = Object.entries(
    ALLOWED_TRANSITIONS
  )
    .filter(([, targets]) => targets.includes(status))
    .map(([from]) => from);

  const update = {
    status,
    ...(note !== undefined && {
      [NOTE_FIELD]: note,
    }),
    ...(status === "completed" && {
      completedAt: new Date(),
    }),
  };

  const updated = fromStatuses.length
    ? await Maintenance.findOneAndUpdate(
        {
          _id: id,
          roomId: { $in: roomIds },
          status: { $in: fromStatuses },
        },
        update,
        {
          returnDocument: "after",
          runValidators: true,
        }
      )
        .populate(OWNER_POPULATE)
        .lean()
    : null;

  if (updated) {
    return { request: updated };
  }

  const exists = await Maintenance.exists({
    _id: id,
    roomId: { $in: roomIds },
  });

  return {
    error: exists
      ? "INVALID_TRANSITION"
      : "NOT_FOUND",
  };
};

module.exports = {
  validateCreateInput,
  validateStatusInput,
  parseListQuery,
  createRequest,
  listTenantRequests,
  cancelRequest,
  listOwnerRequests,
  updateRequestStatus,
};