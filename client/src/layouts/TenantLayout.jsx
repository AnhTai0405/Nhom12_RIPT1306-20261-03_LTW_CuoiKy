import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../store/authSlice";
import "../styles/layout.css";
import ThemeToggle from "../components/common/ThemeToggle";

const menu = [
  { path: "/tenant", label: "Tổng quan" },
  { path: "/tenant/find-room", label: "Tìm phòng trọ" },
  { path: "/tenant/rental-requests", label: "Yêu cầu thuê phòng" },
  { path: "/tenant/room", label: "Phòng của tôi" },
  { path: "/tenant/contract", label: "Hợp đồng" },
  { path: "/tenant/invoices", label: "Hóa đơn" },
  { path: "/tenant/maintenance", label: "Yêu cầu sửa chữa" },
  { path: "/tenant/profile", label: "Thông tin cá nhân" },
];

export default function TenantLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-layout">
      <header className="app-header">
        <span className="brand">Boarding House - Tenant</span>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <ThemeToggle />
          <button onClick={handleLogout}>Đăng xuất</button>
        </div>
      </header>

      <div className="dashboard-body">
        <aside className="sidebar">
          <h3>NGƯỜI THUÊ TRỌ</h3>

          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/tenant"}
              className={({ isActive }) =>
                isActive ? "menu-link active" : "menu-link"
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