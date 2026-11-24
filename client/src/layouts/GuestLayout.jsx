import { Link, Outlet } from "react-router-dom";
import "../styles/layout.css";

export default function GuestLayout() {
  return (
    <div className="guest-layout">
      <header className="app-header">
        <Link to="/" className="brand">
          Boarding House
        </Link>

        <nav className="guest-nav">
          <Link to="/">Trang chủ</Link>
          <Link to="/login">Đăng nhập</Link>
        </nav>
      </header>

      <main className="guest-content">
        <Outlet />
      </main>

      <footer className="app-footer">
        © 2026 - Boarding House Management - Nhóm 13
      </footer>
    </div>
  );
}