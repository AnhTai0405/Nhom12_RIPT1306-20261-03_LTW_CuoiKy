export const MAINTENANCE_STATUS_LABELS = {
  pending: 'Chờ xử lý',
  processing: 'Đang xử lý',
  completed: 'Hoàn thành',
  rejected: 'Từ chối',
};

export const MAINTENANCE_STATUS_OPTIONS = [
  { value: '', label: 'Tất cả' },
  { value: 'pending', label: MAINTENANCE_STATUS_LABELS.pending },
  { value: 'processing', label: MAINTENANCE_STATUS_LABELS.processing },
  { value: 'completed', label: MAINTENANCE_STATUS_LABELS.completed },
];

export const PRIORITY_LABELS = { low: 'Thấp', medium: 'Trung bình', high: 'Cao' };

export const PRIORITY_OPTIONS = [
  { value: 'low', label: PRIORITY_LABELS.low },
  { value: 'medium', label: PRIORITY_LABELS.medium },
  { value: 'high', label: PRIORITY_LABELS.high },
];

// Bước kế tiếp hợp lệ của quy trình (server vẫn kiểm tra lại)
export const NEXT_STATUS = {
  pending: { status: 'processing', label: 'Bắt đầu xử lý' },
  processing: { status: 'completed', label: 'Đánh dấu hoàn thành' },
};

export const formatDateTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('vi-VN');
};