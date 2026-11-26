import { useEffect, useState } from 'react';

// Trả về giá trị "trễ" sau delay ms kể từ lần thay đổi cuối cùng
const useDebounce = (value, delay = 400) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer); // cleanup: hủy timer cũ khi value đổi hoặc unmount
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;