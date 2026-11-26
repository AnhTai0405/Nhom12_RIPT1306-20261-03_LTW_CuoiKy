const mongoose = require('mongoose');
const service = require('../services/maintenanceService');

// CHỈNH Ở ĐÂY nếu req.user của nhóm dùng field khác (ví dụ req.user.id)
const getUserId = (req) => req.user._id;

const badRequest = (res, errors, message = 'Dữ liệu không hợp lệ') =>
  res.status(400).json({ success: false, message, errors });

const invalidId = (res) =>
  res.status(400).json({ success: false, message: 'ID yêu cầu không hợp lệ' });

// ---- Tenant ----
const createRequest = async (req, res, next) => {
  try {
    const { errors, value } = service.validateCreateInput(req.body);
    if (errors.length > 0) return badRequest(res, errors);

    const result = await service.createRequest(getUserId(req), value, req.files || []);
    if (result.error === 'NO_CONTRACT') {
      return res
        .status(403)
        .json({ success: false, message: 'Bạn chưa có hợp đồng đang hiệu lực nên không thể gửi yêu cầu' });
    }
    if (result.error === 'WRONG_ROOM') {
      return res
        .status(403)
        .json({ success: false, message: 'Bạn chỉ được gửi yêu cầu cho phòng mình đang thuê' });
    }
    if (result.error === 'UPLOAD_FAILED') {
      return res
        .status(500)
        .json({ success: false, message: 'Không tải được ảnh lên. Vui lòng thử lại.' });
    }

    return res.status(201).json({ success: true, message: 'Đã gửi yêu cầu sửa chữa', data: result.request });
  } catch (error) {
    return next(error);
  }
};

const listMyRequests = async (req, res, next) => {
  try {
    const { errors, params } = service.parseListQuery(req.query);
    if (errors.length > 0) return badRequest(res, errors, 'Tham số truy vấn không hợp lệ');

    const { items, meta } = await service.listTenantRequests(getUserId(req), params);
    return res.status(200).json({ success: true, data: items, meta });
  } catch (error) {
    return next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return invalidId(res);

    const result = await service.cancelRequest(getUserId(req), req.params.id);
    if (result.error === 'NOT_FOUND') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu' });
    }
    if (result.error === 'NOT_PENDING') {
      return res
        .status(409)
        .json({ success: false, message: 'Chỉ hủy được yêu cầu đang ở trạng thái chờ xử lý' });
    }

    return res.status(200).json({ success: true, message: 'Đã hủy yêu cầu' });
  } catch (error) {
    return next(error);
  }
};

// ---- Owner ----
const listOwnerRequests = async (req, res, next) => {
  try {
    const { errors, params } = service.parseListQuery(req.query);
    if (errors.length > 0) return badRequest(res, errors, 'Tham số truy vấn không hợp lệ');

    const { items, meta } = await service.listOwnerRequests(getUserId(req), params);
    return res.status(200).json({ success: true, data: items, meta });
  } catch (error) {
    return next(error);
  }
};

const updateRequestStatus = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return invalidId(res);

    const { errors, value } = service.validateStatusInput(req.body);
    if (errors.length > 0) return badRequest(res, errors);

    const result = await service.updateRequestStatus(getUserId(req), req.params.id, value);
    if (result.error === 'NOT_FOUND') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu' });
    }
    if (result.error === 'INVALID_TRANSITION') {
      return res.status(409).json({
        success: false,
        message: 'Không thể chuyển sang trạng thái này. Quy trình: chờ xử lý, đang xử lý, hoàn thành',
      });
    }

    return res.status(200).json({ success: true, message: 'Đã cập nhật trạng thái', data: result.request });
  } catch (error) {
    return next(error);
  }
};

module.exports = { createRequest, listMyRequests, cancelRequest, listOwnerRequests, updateRequestStatus };