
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

module.exports = {
  getContracts,
  getContractById,
};
