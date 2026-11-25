import { Routes, Route } from "react-router-dom";

import Home from "../pages/guest/Home";
import Login from "../pages/guest/Login";
import Register from "../pages/guest/Register";
import OwnerDashboard from "../pages/owner/OwnerDashboard";
import TenantDashboard from "../pages/tenant/TenantDashboard";

import ProtectedRoute from "./ProtectedRoute";

import GuestLayout from "../layouts/GuestLayout";
import OwnerLayout from "../layouts/OwnerLayout";
import TenantLayout from "../layouts/TenantLayout";

function Placeholder({ title }) {
  return (
    <div>
      <h1>{title}</h1>
      <p>Chức năng đang được phát triển.</p>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* GUEST */}
      <Route element={<GuestLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* OWNER */}
      <Route element={<ProtectedRoute roles={["owner"]} />}>
        <Route path="/owner" element={<OwnerLayout />}>
          <Route index element={<OwnerDashboard />} />

          <Route
            path="buildings"
            element={<Placeholder title="Quản lý dãy trọ" />}
          />

          <Route
            path="rooms"
            element={<Placeholder title="Quản lý phòng trọ" />}
          />

          <Route
            path="tenants"
            element={<Placeholder title="Quản lý người thuê" />}
          />

          <Route
            path="contracts"
            element={<Placeholder title="Quản lý hợp đồng" />}
          />

          <Route
            path="meters"
            element={<Placeholder title="Chỉ số điện nước" />}
          />

          <Route
            path="invoices"
            element={<Placeholder title="Quản lý hóa đơn" />}
          />

          <Route
            path="maintenance"
            element={<Placeholder title="Quản lý sửa chữa" />}
          />

          <Route
            path="reports"
            element={<Placeholder title="Thống kê doanh thu" />}
          />
        </Route>
      </Route>

      {/* TENANT */}
      <Route element={<ProtectedRoute roles={["tenant"]} />}>
        <Route path="/tenant" element={<TenantLayout />}>
          <Route index element={<TenantDashboard />} />

          <Route
            path="room"
            element={<Placeholder title="Phòng của tôi" />}
          />

          <Route
            path="contract"
            element={<Placeholder title="Hợp đồng của tôi" />}
          />

          <Route
            path="invoices"
            element={<Placeholder title="Hóa đơn của tôi" />}
          />

          <Route
            path="maintenance"
            element={<Placeholder title="Yêu cầu sửa chữa" />}
          />

          <Route
            path="profile"
            element={<Placeholder title="Thông tin cá nhân" />}
          />
        </Route>
      </Route>

      {/* ERROR */}
      <Route
        path="/403"
        element={<h1>403 - Bạn không có quyền truy cập</h1>}
      />

      <Route
        path="*"
        element={<h1>404 - Không tìm thấy trang</h1>}
      />
    </Routes>
  );
}