
const mongoose = require("mongoose");

const User = require("../models/User");
const Contract = require("../models/Contract");
const Room = require("../models/Room");
const Building = require("../models/Building");

const tenantService = require("../services/tenantService");


const getTenants = async (req, res) => {
  try {
    const tenantIds = await Contract.distinct("tenantId", {
      ownerId: req.user._id,
    });

    const tenants = await User.find({
      _id: { $in: tenantIds },
      role: "tenant",
    })
      .select("fullName email phone avatar isActive createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: "Lấy danh sách người thuê thành công",
      data: tenants,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Không thể lấy danh sách người thuê",
    });
  }
};

const getTenantById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "ID người thuê không hợp lệ",
      });
    }

    const contracts = await Contract.find({
      tenantId: id,
      ownerId: req.user._id,
    })
      .populate({
        path: "roomId",
        model: Room,
        select: "roomNumber floor area price status buildingId",
        populate: {
          path: "buildingId",
          model: Building,
          match: { ownerId: req.user._id },
          select: "name address",
        },
      })
      .sort({ createdAt: -1 })
      .lean();

    if (contracts.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người thuê",
      });
    }

    const tenant = await User.findOne({
      _id: id,
      role: "tenant",
    })
      .select("fullName email phone avatar isActive createdAt")
      .lean();

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người thuê",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lấy thông tin người thuê thành công",
      data: {
        ...tenant,
        contracts: contracts.map((contract) => ({
          ...contract,
          roomId: contract.roomId?.buildingId
            ? contract.roomId
            : null,
        })),
      },
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Không thể lấy thông tin người thuê",
    });
  }
};


const getUserId = (req) => req.user._id;

const getRoom = async (req, res, next) => {
  try {
    const room = await tenantService.getTenantRoom(
      getUserId(req)
    );

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Bạn chưa có phòng đang thuê",
      });
    }

    return res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    return next(error);
  }
};

const getContract = async (req, res, next) => {
  try {
    const contract =
      await tenantService.getTenantContract(
        getUserId(req)
      );

    if (!contract) {
      return res.status(404).json({
        success: false,
        message: "Bạn chưa có hợp đồng đang hiệu lực",
      });
    }

    return res.status(200).json({
      success: true,
      data: contract,
    });
  } catch (error) {
    return next(error);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const data =
      await tenantService.getTenantDashboard(
        getUserId(req)
      );

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const profile = await tenantService.getProfile(
      getUserId(req)
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản",
      });
    }

    return res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    return next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { errors, updates } =
      tenantService.validateProfileUpdate(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Dữ liệu không hợp lệ",
        errors,
      });
    }

    const profile = await tenantService.updateProfile(
      getUserId(req),
      updates
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Đã cập nhật hồ sơ",
      data: profile,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  // Owner
  getTenants,
  getTenantById,

  // Tenant
  getRoom,
  getContract,
  getDashboard,
  getProfile,
  updateProfile,
};
