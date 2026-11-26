const tenantService = require('../services/tenantService');

// CHỈNH Ở ĐÂY nếu req.user của nhóm dùng field khác (ví dụ req.user.id)
const getUserId = (req) => req.user._id;

const getRoom = async (req, res, next) => {
  try {
    const room = await tenantService.getTenantRoom(getUserId(req));
    if (!room) {
      return res
        .status(404)
        .json({ success: false, message: 'Bạn chưa có phòng đang thuê' });
    }
    return res.status(200).json({ success: true, data: room });
  } catch (error) {
    return next(error);
  }
};

const getContract = async (req, res, next) => {
  try {
    const contract = await tenantService.getTenantContract(getUserId(req));
    if (!contract) {
      return res
        .status(404)
        .json({ success: false, message: 'Bạn chưa có hợp đồng đang hiệu lực' });
    }
    return res.status(200).json({ success: true, data: contract });
  } catch (error) {
    return next(error);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const data = await tenantService.getTenantDashboard(getUserId(req));
    return res.status(200).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const profile = await tenantService.getProfile(getUserId(req));
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản' });
    }
    return res.status(200).json({ success: true, data: profile });
  } catch (error) {
    return next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { errors, updates } = tenantService.validateProfileUpdate(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Dữ liệu không hợp lệ', errors });
    }

    const profile = await tenantService.updateProfile(getUserId(req), updates);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản' });
    }
    return res.status(200).json({ success: true, message: 'Đã cập nhật hồ sơ', data: profile });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getRoom, getContract, getDashboard, getProfile, updateProfile };