export const CONTACT_LIMITS = {
  name: { min: 2, max: 100 },
  message: { min: 10, max: 1000 },
};

const PHONE_REGEX = /^(\+84|0)\d{9}$/;

export const validateContact = ({ name, phone, message }) => {
  const errors = {};
  const cleanName = name.trim();
  const cleanPhone = phone.trim().replace(/[\s.\-]/g, '');
  const cleanMessage = message.trim();

  if (cleanName.length < CONTACT_LIMITS.name.min || cleanName.length > CONTACT_LIMITS.name.max) {
    errors.name = `Họ tên phải từ ${CONTACT_LIMITS.name.min} đến ${CONTACT_LIMITS.name.max} ký tự`;
  }
  if (!PHONE_REGEX.test(cleanPhone)) {
    errors.phone = 'Số điện thoại không hợp lệ (ví dụ 0912345678)';
  }
  if (
    cleanMessage.length < CONTACT_LIMITS.message.min ||
    cleanMessage.length > CONTACT_LIMITS.message.max
  ) {
    errors.message = `Nội dung phải từ ${CONTACT_LIMITS.message.min} đến ${CONTACT_LIMITS.message.max} ký tự`;
  }

  return errors;
};