import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div>
      <h1>Boarding House Management</h1>
      <p>Hệ thống quản lý nhà trọ - Nhóm 13</p>
      <Link to="/login">Đăng nhập</Link>
    </div>
  );
}