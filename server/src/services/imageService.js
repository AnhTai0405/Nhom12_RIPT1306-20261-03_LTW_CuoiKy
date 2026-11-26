const { getCloudinary } = require('../config/cloudinary');

// ===== CHỈNH Ở ĐÂY theo schema Maintenance.images (đã thống nhất với A) =====
const IMAGE_STORAGE = 'object'; // 'object' -> { url, publicId } | 'url' -> chỉ lưu chuỗi URL
// ============================================================================
const UPLOAD_FOLDER = 'boarding-house/maintenance';

const toStoredImage = ({ url, publicId }) => (IMAGE_STORAGE === 'object' ? { url, publicId } : url);

// Lấy public_id từ dữ liệu đã lưu (dạng object hoặc chuỗi URL của Cloudinary)
const extractPublicId = (image) => {
  if (!image) return null;
  if (typeof image === 'object' && image.publicId) return image.publicId;
  const url = typeof image === 'string' ? image : image.url;
  const match = typeof url === 'string' ? url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-z0-9]+$/i) : null;
  return match ? match[1] : null;
};

const uploadBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = getCloudinary().uploader.upload_stream(
      {
        folder: UPLOAD_FOLDER,
        resource_type: 'image',
        use_filename: false, // không dùng tên gốc của người dùng
        unique_filename: true,
        overwrite: false,
        transformation: [{ width: 1600, height: 1600, crop: 'limit' }],
      },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });

const deleteByPublicIds = async (publicIds) => {
  // Chỉ xóa ảnh nằm trong thư mục của dự án
  const safeIds = publicIds.filter(
    (id) => typeof id === 'string' && id.startsWith(`${UPLOAD_FOLDER}/`)
  );
  if (safeIds.length === 0) return;

  try {
    const cloudinary = getCloudinary();
    await Promise.allSettled(
      safeIds.map((id) => cloudinary.uploader.destroy(id, { resource_type: 'image' }))
    );
  } catch (error) {
    console.error('Cloudinary cleanup failed:', error.message); // dọn ảnh là best-effort
  }
};

const deleteStoredImages = (images = []) =>
  deleteByPublicIds(images.map(extractPublicId).filter(Boolean));

// Upload tất cả; một ảnh lỗi thì xóa các ảnh đã lên rồi ném lỗi
const uploadImages = async (files = []) => {
  if (files.length === 0) return [];

  const results = await Promise.allSettled(files.map((file) => uploadBuffer(file.buffer)));
  const uploaded = results
    .filter((item) => item.status === 'fulfilled')
    .map((item) => ({ url: item.value.secure_url, publicId: item.value.public_id }));

  const failed = results.find((item) => item.status === 'rejected');
  if (failed) {
    await deleteByPublicIds(uploaded.map((item) => item.publicId));
    console.error('Cloudinary upload failed:', failed.reason?.message);
    throw failed.reason;
  }
  return uploaded;
};

module.exports = { toStoredImage, uploadImages, deleteByPublicIds, deleteStoredImages };