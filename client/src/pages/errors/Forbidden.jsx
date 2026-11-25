
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import "../../styles/error.css";

export default function Forbidden() {
  const { user } = useSelector((state) => state.auth);

  const homePath =
    user?.role === "owner"
      ? "/owner"
      : user?.role === "tenant"
      ? "/tenant"
      : "/login";

  return (
    <div className="error-page">
      <div className="error-card">
        <div className="error-code">403</div>
        <h1>Không có quyền truy cập</h1>
        <p>
          Tài khoản của bạn không có quyền sử dụng chức năng này.
        </p>

        <Link className="error-button" to={homePath}>
          Quay về trang quản lý
        </Link>
      </div>
    </div>
  );
}
