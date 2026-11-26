const mongoose = require('mongoose');
const contactService = require('../services/contactService');

// CHỈNH Ở ĐÂY nếu req.user của nhóm dùng field khác (ví dụ req.user.id)
const getOwnerId = (req) => req.user._id;

const submitContact = async (req, res, next) => {
  try {
    const { errors, value } = contactService.validateContactInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Dữ liệu không hợp lệ', errors });
    }

    const contact = await contactService.createContact(value);
    if (!contact) {
      return res
        .status(404)
        .json({ success: false, message: 'Phòng không tồn tại hoặc không còn trống' });
    }

    return res.status(201).json({
      success: true,
      message: 'Đã gửi liên hệ. Chủ trọ sẽ liên lạc với bạn sớm.',
      data: { _id: contact._id },
    });
  } catch (error) {
    return next(error);
  }
};

const listContacts = async (req, res, next) => {
  try {
    const { errors, params } = contactService.parseOwnerContactQuery(req.query);
    if (errors.length > 0) {
      return res
        .status(400)
        .json({ success: false, message: 'Tham số truy vấn không hợp lệ', errors });
    }

    const { items, meta } = await contactService.listOwnerContacts(getOwnerId(req), params);
    return res.status(200).json({ success: true, data: items, meta });
  } catch (error) {
    return next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'ID liên hệ không hợp lệ' });
    }

    const status = req.body?.status;
    if (typeof status !== 'string' || !contactService.CONTACT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái không hợp lệ',
        errors: [
          {
            field: 'status',
            message: `status phải là một trong: ${contactService.CONTACT_STATUSES.join(', ')}`,
          },
        ],
      });
    }

    const contact = await contactService.updateContactStatus(getOwnerId(req), id, status);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy liên hệ' });
    }

    return res.status(200).json({ success: true, message: 'Đã cập nhật trạng thái', data: contact });
  } catch (error) {
    return next(error);
  }
};

const removeContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'ID liên hệ không hợp lệ' });
    }

    const deleted = await contactService.deleteOwnerContact(getOwnerId(req), id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy liên hệ' });
    }

    return res.status(200).json({ success: true, message: 'Đã xóa liên hệ' });
  } catch (error) {
    return next(error);
  }
};

module.exports = { submitContact, listContacts, updateStatus, removeContact };