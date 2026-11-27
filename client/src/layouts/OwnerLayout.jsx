
import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useDispatch } from "react-redux";
import { logout } from "../store/authSlice";
import "../styles/layout.css";
import ThemeToggle from "../components/common/ThemeToggle";

const menu = [
  { path: "/owner", label: "Tổng quan" },
  { path: "/owner/buildings", label: "Dãy trọ" },
  { path: "/owner/rooms", label: "Phòng trọ" },
  { path: "/owner/tenants", label: "Người thuê" },
  { path: "/owner/contracts", label: "Hợp đồng" },
  { path: "/owner/meters", label: "Điện nước" },
  { path: "/owner/invoices", label: "Hóa đơn" },
  { path: "/owner/maintenance", label: "Sửa chữa" },
  { path: "/owner/contacts", label: "Liên hệ" },
  { path: "/owner/reports", label: "Thống kê" },
];

export default function OwnerLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <div className="dashboard-layout">
      <header className="app-header">
        <span className="brand">Boarding House - Owner</span>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <ThemeToggle />
          <button onClick={handleLogout}>Đăng xuất</button>
        </div>
      </header>

      <div className="dashboard-body">
        <aside className="sidebar">
          <h3>QUẢN LÝ NHÀ TRỌ</h3>

          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/owner"}
              className={({ isActive }) =>
                isActive
                  ? "menu-link active"
                  : "menu-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </aside>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
