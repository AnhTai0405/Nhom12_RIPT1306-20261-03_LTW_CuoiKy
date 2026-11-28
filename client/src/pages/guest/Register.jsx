
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { register, clearError } from "../../store/authSlice";
import "../../styles/auth.css";

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "";
  const target = /^\/tenant\/find-room\/[a-fA-F0-9]{24}$/.test(redirect)
    ? redirect
    : "/tenant";

  const { loading, error } = useSelector(
    (state) => state.auth
  );

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [localError, setLocalError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setLocalError("");
    dispatch(clearError());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      form.fullName.trim().length < 2 ||
      form.fullName.trim().length > 100
    ) {
      setLocalError("Họ tên phải từ 2 đến 100 ký tự");
      return;
    }

    if (form.password.length < 8) {
      setLocalError("Mật khẩu phải có ít nhất 8 ký tự");
      return;
    }

    if (new TextEncoder().encode(form.password).length > 72) {
      setLocalError("Mật khẩu vượt quá độ dài cho phép");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setLocalError("Mật khẩu xác nhận không khớp");
      return;
    }

    setLocalError("");

    try {
      await dispatch(
        register({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          password: form.password,
        })
      ).unwrap();

      navigate(target, { replace: true });
    } catch {
      return;
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">⌂</div>
          <h1>Đăng ký tài khoản</h1>
          <p>Tạo tài khoản người thuê trọ</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="fullName">Họ và tên</label>
            <input
              id="fullName"
              type="text"
              name="fullName"
              placeholder="Nhập họ và tên"
              value={form.fullName}
              onChange={handleChange}
              autoComplete="name"
              maxLength={100}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="Nhập địa chỉ email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Mật khẩu</label>

            <div className="auth-password">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Ít nhất 8 ký tự"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />

              <button
                type="button"
                className="auth-toggle"
                aria-pressed={showPassword}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Ẩn" : "Hiện"}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="confirmPassword">
              Xác nhận mật khẩu
            </label>

            <div className="auth-password">
              <input
                id="confirmPassword"
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                placeholder="Nhập lại mật khẩu"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="auth-toggle"
                aria-pressed={showConfirm}
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? "Ẩn" : "Hiện"}
              </button>
            </div>
          </div>

          {(localError || error) && (
            <p className="auth-error" role="alert">
              {localError || error}
            </p>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Đang đăng ký..." : "Đăng ký"}
          </button>
        </form>

        <div className="auth-footer">
          Đã có tài khoản?{" "}
          <Link to={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"}>Đăng nhập ngay</Link>

          <Link className="auth-back" to="/">
            Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
