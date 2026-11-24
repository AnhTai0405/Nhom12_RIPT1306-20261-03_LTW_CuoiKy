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