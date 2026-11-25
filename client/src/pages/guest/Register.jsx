
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { register, clearError } from "../../store/authSlice";

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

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

      navigate("/tenant", { replace: true });
    } catch {
      return;
    }
  };

  return (
    <div>
      <h1>Đăng ký tài khoản</h1>
      <p>Tạo tài khoản người thuê trọ</p>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="fullName">Họ và tên</label>
          <input
            id="fullName"
            type="text"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            autoComplete="name"
            maxLength={100}
            required
          />
        </div>

        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label htmlFor="password">Mật khẩu</label>
          <input
            id="password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </div>

        <div>
          <label htmlFor="confirmPassword">
            Xác nhận mật khẩu
          </label>
          <input
            id="confirmPassword"
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />
        </div>

        {(localError || error) && (
          <p role="alert" style={{ color: "red" }}>
            {localError || error}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Đang đăng ký..." : "Đăng ký"}
        </button>
      </form>

      <p>
        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
      </p>

      <Link to="/">Về trang chủ</Link>
    </div>
  );
}
