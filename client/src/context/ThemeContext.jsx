
import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import '../styles/theme.css';

export const ThemeContext = createContext(null);

const STORAGE_KEY = 'theme';
const THEMES = ['light', 'dark'];

const readStoredTheme = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return THEMES.includes(stored) ? stored : null;
  } catch {
    return null; // trình duyệt chặn localStorage
  }
};

const getSystemTheme = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => readStoredTheme() ?? getSystemTheme());
  // Đã tự chọn thì không còn theo cài đặt hệ thống. Dùng ref vì không cần render lại.
  const userChoseRef = useRef(readStoredTheme() !== null);

  // Áp theme lên <html>; CSS variables trong theme.css làm phần còn lại
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Chưa tự chọn thì theo hệ điều hành khi nó đổi
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event) => {
      if (!userChoseRef.current) setTheme(event.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  // Đồng bộ khi đổi theme ở tab khác
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY && THEMES.includes(event.newValue)) {
        userChoseRef.current = true;
        setTheme(event.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const chooseTheme = useCallback((next) => {
    if (!THEMES.includes(next)) return;
    userChoseRef.current = true;
    setTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // không lưu được thì vẫn đổi trong phiên hiện tại
    }
  }, []);

  const toggleTheme = useCallback(
    () => chooseTheme(theme === 'dark' ? 'light' : 'dark'),
    [theme, chooseTheme]
  );

  // useMemo giữ nguyên tham chiếu value, tránh render lại các component dùng useTheme() vô ích
  const value = useMemo(
    () => ({ theme, isDark: theme === 'dark', setTheme: chooseTheme, toggleTheme }),
    [theme, chooseTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};