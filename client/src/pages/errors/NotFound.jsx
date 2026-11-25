
import { Link } from "react-router-dom";
import "../../styles/error.css";

export default function NotFound() {
  return (
    <div className="error-page">
      <div className="error-card">
        <div className="error-code">404</div>
        <h1>Không tìm thấy trang</h1>
        <p>
          Trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển.
        </p>

        <Link className="error-button" to="/">
          Quay về trang chủ
        </Link>
      </div>
    </div>
  );
}
