
import { Routes, Route } from "react-router-dom";

// Guest pages
import Home from "../pages/guest/Home";
import Login from "../pages/guest/Login";
import Register from "../pages/guest/Register";

// Owner dashboard
import OwnerDashboard from "../pages/owner/OwnerDashboard";

// Module A - Core Management
import Tenants from "../pages/owner/Tenants";
import Contracts from "../pages/owner/Contracts";
import MeterReadings from "../pages/owner/MeterReadings";
import Invoices from "../pages/owner/Invoices";

// Module B - Owner Management
import Buildings from "../pages/owner/Buildings";
import Rooms from "../pages/owner/Rooms";
import RoomDetail from "../pages/owner/RoomDetail";
import Reports from "../pages/owner/Reports";

// Tenant pages
import TenantDashboard from "../pages/tenant/TenantDashboard";

// Error pages
import Forbidden from "../pages/errors/Forbidden";
import NotFound from "../pages/errors/NotFound";

// Route protection
import ProtectedRoute from "./ProtectedRoute";

// Layouts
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
      {/* Guest Routes */}
      <Route element={<GuestLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Owner Routes */}
      <Route element={<ProtectedRoute roles={["owner"]} />}>
        <Route path="/owner" element={<OwnerLayout />}>
          <Route index element={<OwnerDashboard />} />

          {/* Module B */}
          <Route path="buildings" element={<Buildings />} />

          <Route path="rooms" element={<Rooms />} />

          <Route path="rooms/:id" element={<RoomDetail />} />

          {/* Module A */}
          <Route path="tenants" element={<Tenants />} />

          <Route path="contracts" element={<Contracts />} />

          <Route path="meters" element={<MeterReadings />} />

          <Route path="invoices" element={<Invoices />} />

          {/* Module C - Pending Integration */}
          <Route
            path="maintenance"
            element={<Placeholder title="Quản lý sửa chữa" />}
          />

          {/* Module B */}
          <Route path="reports" element={<Reports />} />
        </Route>
      </Route>

      {/* Tenant Routes */}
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

      {/* Error Routes */}
      <Route path="/403" element={<Forbidden />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
