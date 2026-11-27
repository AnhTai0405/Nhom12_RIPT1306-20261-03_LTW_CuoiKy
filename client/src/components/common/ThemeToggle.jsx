import useTheme from '../../hooks/useTheme';
import './ThemeToggle.css';

// aria-pressed báo trạng thái bật/tắt; nhãn giữ cố định để trình đọc màn hình không bị rối
const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-pressed={isDark}>
      <span aria-hidden="true">{isDark ? '☾' : '☀'}</span> Chế độ tối
    </button>
  );
};

export default ThemeToggle;