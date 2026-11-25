const contactService = require('../services/contactService');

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

    // Chỉ trả _id, không lộ ownerId hay dữ liệu nội bộ
    return res.status(201).json({
      success: true,
      message: 'Đã gửi liên hệ. Chủ trọ sẽ liên lạc với bạn sớm.',
      data: { _id: contact._id },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { submitContact };