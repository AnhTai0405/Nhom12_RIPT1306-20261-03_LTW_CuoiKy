
const mongoose = require("mongoose");
const Contract = require("../models/Contract");
const Building = require("../models/Building");
const Room = require("../models/Room");
const User = require("../models/User");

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

    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Trạng thái hợp đồng không hợp lệ",
        });
      }

      filter.status = status;
    }

    if (roomId) {
      if (!mongoose.isValidObjectId(roomId)) {
        return res.status(400).json({
          success: false,
          message: "ID phòng không hợp lệ",
        });
      }

      filter.roomId = roomId;
    }

    if (tenantId) {
      if (!mongoose.isValidObjectId(tenantId)) {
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

    if (!mongoose.isValidObjectId(id)) {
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
      startDate,
      endDate,
      monthlyRent,
      deposit = 0,
      note = "",
    } = req.body || {};

    const ownerId = req.user._id;

    if (
      typeof roomId !== "string" ||
      typeof tenantId !== "string" ||
      !mongoose.isValidObjectId(roomId) ||
      !mongoose.isValidObjectId(tenantId)
    ) {
      return res.status(400).json({
        success: false,
        message: "ID phòng hoặc người thuê không hợp lệ",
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
      const tenant = await User.findOne({
        _id: tenantId,
        role: "tenant",
        isActive: true,
      }).session(session);

      if (!tenant) {
        fail(404, "Không tìm thấy người thuê hợp lệ");
      }

      const room = await Room.findById(roomId).session(session);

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
            tenantId,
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

module.exports = {
  getContracts,
  getContractById,
  createContract,
};
