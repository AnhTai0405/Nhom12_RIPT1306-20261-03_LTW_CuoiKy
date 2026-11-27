export const EMPTY_FILTERS = {
  q: '',
  minPrice: '',
  maxPrice: '',
  minArea: '',
  maxArea: '',
};

const checkNonNegative = (value, label, field, errors) => {
  if (value === '') return;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    errors[field] = `${label} phải là số không âm`;
  }
};

const checkRange = (min, max, field, message, errors) => {
  if (errors[field] || min === '' || max === '') return;
  if (Number(min) > Number(max)) errors[field] = message;
};

export const validateRoomFilters = (filters) => {
  const errors = {};
  const { q, minPrice, maxPrice, minArea, maxArea } = filters;

  if (q.trim().length > 50) errors.q = 'Từ khóa tối đa 50 ký tự';
  checkNonNegative(minPrice, 'Giá tối thiểu', 'minPrice', errors);
  checkNonNegative(maxPrice, 'Giá tối đa', 'maxPrice', errors);
  checkNonNegative(minArea, 'Diện tích tối thiểu', 'minArea', errors);
  checkNonNegative(maxArea, 'Diện tích tối đa', 'maxArea', errors);

  if (!errors.minPrice && !errors.maxPrice) {
    checkRange(minPrice, maxPrice, 'maxPrice', 'Giá tối đa phải lớn hơn hoặc bằng giá tối thiểu', errors);
  }
  if (!errors.minArea && !errors.maxArea) {
    checkRange(minArea, maxArea, 'maxArea', 'Diện tích tối đa phải lớn hơn hoặc bằng diện tích tối thiểu', errors);
  }

  return errors;
};

export const hasActiveFilters = (filters) =>
  Object.values(filters).some((value) => value.trim() !== '');