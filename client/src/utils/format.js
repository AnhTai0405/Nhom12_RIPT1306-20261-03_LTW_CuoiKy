const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

export const formatCurrency = (value) =>
  Number.isFinite(value) ? currencyFormatter.format(value) : 'Liên hệ';

// images có thể là: mảng chuỗi URL, mảng { url }, hoặc một chuỗi đơn
const toUrl = (image) => {
  if (!image) return '';
  if (typeof image === 'string') return image;
  return image.url || '';
};

export const getFirstImageUrl = (images) =>
  Array.isArray(images) ? toUrl(images[0]) : toUrl(images);
// Trả về mảng URL ảnh (chấp nhận mảng chuỗi, mảng { url } hoặc một chuỗi đơn)
export const getImageUrls = (images) => {
  const list = Array.isArray(images) ? images : [images];
  return list.map(toUrl).filter(Boolean);
};
export const formatDate = (value) => {
  if (!value) return 'Chưa cập nhật';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Chưa cập nhật' : date.toLocaleDateString('vi-VN');
};