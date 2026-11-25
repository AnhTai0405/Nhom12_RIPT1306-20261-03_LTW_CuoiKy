
const mongoose = require("mongoose");
const Contract = require("../models/Contract");
const Building = require("../models/Building");
const Room = require("../models/Room");
const User = require("../models/User");

const isValidId = (id) => {
  return (
    typeof id === "string" &&
    /^[a-fA-F0-9]{24}$/.test(id) &&
    mongoose.isValidObjectId(id)
  );
};

const populateContract = (query, ownerId) => {
  return query
    .populate({
      path: "tenantId",
      model: User,
      select: "fullName email phone isActive",
    })
    .populate({
      path: "roomId",
      model: Room,
      select: "roomNumber floor area price status buildingId",
      populate: {
        path: "buildingId",
        model: Building,
        match: { ownerId },
        select: "name address electricityPrice waterPrice",
      },
    });
};

const sanitizeContract = (contract) => ({
  ...contract,
  roomId: contract.roomId?.buildingId
    ? contract.roomId
    : null,
});

const getContracts = async (req, res) => {
  try {
    const { status, roomId, tenantId } = req.query;

    const filter = {
      ownerId: req.user._id,
    };

    const validStatuses = [
      "pending",
      "active",
      "expired",
      "terminated",
    ];

    if (status !== undefined) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Trạng thái hợp đồng không hợp lệ",
        });
      }

      filter.status = status;
    }

    if (roomId !== undefined) {
      if (!isValidId(roomId)) {
        return res.status(400).json({
          success: false,
          message: "ID phòng không hợp lệ",
        });
      }

      filter.roomId = roomId;
    }

    if (tenantId !== undefined) {
      if (!isValidId(tenantId)) {
        return res.status(400).json({
          success: false,
          message: "ID người thuê không hợp lệ",
        });
      }

      filter.tenantId = tenantId;
    }

    const contracts = await populateContract(
      Contract.find(filter),
      req.user._id
    )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: "Lấy danh sách hợp đồng thành công",
      data: contracts.map(sanitizeContract),
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Không thể lấy danh sách hợp đồng",
    });
  }
};

const getContractById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "ID hợp đồng không hợp lệ",
      });
    }

    const contract = await populateContract(
      Contract.findOne({
        _id: id,
        ownerId: req.user._id,
      }),
      req.user._id
    ).lean();

    if (!contract) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy hợp đồng",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lấy chi tiết hợp đồng thành công",
      data: sanitizeContract(contract),
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Không thể lấy thông tin hợp đồng",
    });
  }
};

const createContract = async (req, res) => {
  let session;

  try {
    const {
      roomId,
      tenantId,
      tenantEmail,
      startDate,
      endDate,
      monthlyRent,
      deposit = 0,
      note = "",
    } = req.body || {};

    const ownerId = req.user._id;

    const validTenantId = isValidId(tenantId);

    const validTenantEmail =
      typeof tenantEmail === "string" &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        tenantEmail.trim()
      );

    if (
      !isValidId(roomId) ||
      (!validTenantId && !validTenantEmail) ||
      (tenantId !== undefined && tenantEmail !== undefined)
    ) {
      return res.status(400).json({
        success: false,
        message: "Thông tin phòng hoặc người thuê không hợp lệ",
      });
    }

    if (
      typeof startDate !== "string" ||
      typeof endDate !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Thời hạn hợp đồng không hợp lệ",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start >= end ||
      start > now ||
      end <= now
    ) {
      return res.status(400).json({
        success: false,
        message: "Thời hạn hợp đồng không hợp lệ",
      });
    }

    if (
      !Number.isSafeInteger(monthlyRent) ||
      monthlyRent <= 0 ||
      !Number.isSafeInteger(deposit) ||
      deposit < 0 ||
      typeof note !== "string" ||
      note.length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Thông tin hợp đồng không hợp lệ",
      });
    }

    const fail = (status, message) => {
      const error = new Error(message);
      error.status = status;
      throw error;
    };

    session = await mongoose.startSession();

    let contract;

    await session.withTransaction(async () => {
      const tenantFilter = validTenantId
        ? { _id: tenantId }
        : { email: tenantEmail.trim().toLowerCase() };

      const tenant = await User.findOne({
        ...tenantFilter,
        role: "tenant",
        isActive: true,
      }).session(session);

      if (!tenant) {
        fail(404, "Không tìm thấy người thuê hợp lệ");
      }

      const room = await Room.findById(roomId).session(
        session
      );

      if (!room) {
        fail(404, "Không tìm thấy phòng trọ");
      }

      const building = await Building.findOne({
        _id: room.buildingId,
        ownerId,
        isActive: true,
      }).session(session);

      if (!building) {
        fail(404, "Không tìm thấy phòng thuộc quyền quản lý");
      }

      if (room.status !== "available") {
        fail(409, "Phòng hiện không còn trống");
      }

      const existingContract = await Contract.findOne({
        roomId,
        status: { $in: ["active", "pending"] },
      }).session(session);

      if (existingContract) {
        fail(409, "Phòng đã có hợp đồng chưa kết thúc");
      }

      const updatedRoom = await Room.findOneAndUpdate(
        {
          _id: roomId,
          status: "available",
        },
        {
          $set: { status: "occupied" },
        },
        {
          new: true,
          session,
          runValidators: true,
        }
      );

      if (!updatedRoom) {
        fail(409, "Phòng hiện không còn trống");
      }

      const contracts = await Contract.create(
        [
          {
            ownerId,
            roomId,
            tenantId: tenant._id,
            startDate: start,
            endDate: end,
            monthlyRent,
            deposit,
            note: note.trim(),
            status: "active",
          },
        ],
        { session }
      );

      contract = contracts[0];
    });

    return res.status(201).json({
      success: true,
      message: "Tạo hợp đồng thành công",
      data: contract,
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Hợp đồng bị trùng",
      });
    }

    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Không thể tạo hợp đồng",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const updateContract = async (req, res) => {
  let session;

  try {
    const { id } = req.params;
    const ownerId = req.user._id;
    const body = req.body || {};

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "ID hợp đồng không hợp lệ",
      });
    }

    const allowedFields = [
      "endDate",
      "monthlyRent",
      "deposit",
      "note",
      "status",
    ];

    const fields = Object.keys(body);

    if (
      fields.length === 0 ||
      fields.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message: "Dữ liệu cập nhật không hợp lệ",
      });
    }

    const fail = (status, message) => {
      const error = new Error(message);
      error.status = status;
      throw error;
    };

    session = await mongoose.startSession();

    let updatedContract;

    await session.withTransaction(async () => {
      const contract = await Contract.findOne({
        _id: id,
        ownerId,
      }).session(session);

      if (!contract) {
        fail(404, "Không tìm thấy hợp đồng");
      }

      if (contract.status !== "active") {
        fail(409, "Hợp đồng không còn hiệu lực");
      }

      const room = await Room.findById(
        contract.roomId
      ).session(session);

      if (!room) {
        fail(404, "Không tìm thấy phòng trọ");
      }

      const building = await Building.findOne({
        _id: room.buildingId,
        ownerId,
      }).session(session);

      if (!building) {
        fail(404, "Không tìm thấy phòng thuộc quyền quản lý");
      }

      if (body.status !== undefined) {
        if (
          !["active", "expired", "terminated"].includes(
            body.status
          )
        ) {
          fail(400, "Trạng thái hợp đồng không hợp lệ");
        }

        if (
          ["expired", "terminated"].includes(body.status) &&
          fields.length !== 1
        ) {
          fail(
            400,
            "Không thể kết thúc và chỉnh sửa cùng lúc"
          );
        }
      }

      if (body.endDate !== undefined) {
        if (typeof body.endDate !== "string") {
          fail(400, "Ngày kết thúc không hợp lệ");
        }

        const endDate = new Date(body.endDate);

        if (
          Number.isNaN(endDate.getTime()) ||
          endDate <= contract.startDate ||
          endDate <= contract.endDate ||
          endDate <= new Date()
        ) {
          fail(
            400,
            "Ngày gia hạn phải sau ngày kết thúc hiện tại"
          );
        }

        contract.endDate = endDate;
      }

      if (body.monthlyRent !== undefined) {
        if (
          !Number.isSafeInteger(body.monthlyRent) ||
          body.monthlyRent <= 0
        ) {
          fail(400, "Tiền thuê không hợp lệ");
        }

        contract.monthlyRent = body.monthlyRent;
      }

      if (body.deposit !== undefined) {
        if (
          !Number.isSafeInteger(body.deposit) ||
          body.deposit < 0
        ) {
          fail(400, "Tiền cọc không hợp lệ");
        }

        contract.deposit = body.deposit;
      }

      if (body.note !== undefined) {
        if (
          typeof body.note !== "string" ||
          body.note.length > 1000
        ) {
          fail(400, "Ghi chú không hợp lệ");
        }

        contract.note = body.note.trim();
      }

      if (body.status === "expired") {
        if (contract.endDate > new Date()) {
          fail(400, "Hợp đồng chưa đến ngày hết hạn");
        }

        contract.status = "expired";
      }

      if (body.status === "terminated") {
        contract.status = "terminated";
      }

      await contract.save({ session });

      if (
        ["expired", "terminated"].includes(contract.status)
      ) {
        const remainingContract = await Contract.exists({
          roomId: contract.roomId,
          _id: { $ne: contract._id },
          status: { $in: ["active", "pending"] },
        }).session(session);

        if (!remainingContract) {
          await Room.updateOne(
            {
              _id: contract.roomId,
              status: "occupied",
            },
            {
              $set: { status: "available" },
            },
            {
              session,
              runValidators: true,
            }
          );
        }
      }

      updatedContract = contract;
    });

    return res.status(200).json({
      success: true,
      message: "Cập nhật hợp đồng thành công",
      data: updatedContract,
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Không thể cập nhật hợp đồng",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const getContractOptions = async (req, res) => {
  try {
    const ownerId = req.user._id;

    const buildings = await Building.find({
      ownerId,
      isActive: true,
    })
      .select("name address")
      .lean();

    const buildingIds = buildings.map(
      (building) => building._id
    );

    const rooms = await Room.find({
      buildingId: { $in: buildingIds },
      status: "available",
    })
      .select("roomNumber floor area price buildingId")
      .populate("buildingId", "name address")
      .sort({ roomNumber: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: "Lấy dữ liệu tạo hợp đồng thành công",
      data: {
        rooms,
      },
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Không thể tải dữ liệu tạo hợp đồng",
    });
  }
};

module.exports = {
  getContracts,
  getContractById,
  createContract,
  updateContract,
  getContractOptions,
};
