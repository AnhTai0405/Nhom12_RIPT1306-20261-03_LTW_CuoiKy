const multer = require('multer');

const MAX_FILES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

// Đọc vài byte đầu của file để biết định dạng thật, không tin MIME do client khai
const detectImageType = (buffer) => {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return 'image/png';
  }
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
};

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: MAX_FILES, fields: 10 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const error = new Error('INVALID_FILE_TYPE');
      error.code = 'INVALID_FILE_TYPE';
      return cb(error);
    }
    return cb(null, true);
  },
}).array('images', MAX_FILES);

const fail = (res, status, message) => res.status(status).json({ success: false, message });

// Với request JSON thường, multer tự bỏ qua và gọi next()
const uploadMaintenanceImages = (req, res, next) => {
  uploader(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          return fail(res, 413, 'Mỗi ảnh tối đa 5 MB');
        }
        if (error.code === 'LIMIT_FILE_COUNT' || error.code === 'LIMIT_UNEXPECTED_FILE') {
          return fail(res, 400, `Chỉ được gửi tối đa ${MAX_FILES} ảnh, trong trường "images"`);
        }
        return fail(res, 400, 'Dữ liệu tải lên không hợp lệ');
      }
      if (error.code === 'INVALID_FILE_TYPE') {
        return fail(res, 415, 'Chỉ chấp nhận ảnh JPEG, PNG hoặc WebP');
      }
      return next(error);
    }

    const files = req.files || [];
    const hasFakeImage = files.some((file) => !detectImageType(file.buffer));
    if (hasFakeImage) {
      return fail(res, 415, 'Nội dung tệp không phải ảnh JPEG, PNG hoặc WebP hợp lệ');
    }
    return next();
  });
};

module.exports = { uploadMaintenanceImages };