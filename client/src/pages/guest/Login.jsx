import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../../store/authSlice";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector(
    (state) => state.auth
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const result = await dispatch(
        login({ email, password })
      ).unwrap();

      if (result.user.role === "owner") {
        navigate("/owner");
      } else if (result.user.role === "tenant") {
        navigate("/tenant");
      } else {
        navigate("/");
      }
    } catch {
      // Redux xử lý thông báo lỗi
    }
  };

  return (
    <div>
      <h1>Đăng nhập</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Mật khẩu</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </form>
        <p>
  Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
        </p>
      <Link to="/">Về trang chủ</Link>
    </div>
  );
}