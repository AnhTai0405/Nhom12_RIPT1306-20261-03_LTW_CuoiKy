
import { Routes, Route } from "react-router-dom";

import Home from "../pages/guest/Home";
import Login from "../pages/guest/Login";
import Register from "../pages/guest/Register";

import OwnerDashboard from "../pages/owner/OwnerDashboard";
<<<<<<< HEAD
import Buildings from "../pages/owner/Buildings";
import Rooms from "../pages/owner/Rooms";
import RoomDetail from "../pages/owner/RoomDetail";
import Reports from "../pages/owner/Reports";
=======
import Tenants from "../pages/owner/Tenants";
import Contracts from "../pages/owner/Contracts";
import MeterReadings from "../pages/owner/MeterReadings";
import Invoices from "../pages/owner/Invoices";

>>>>>>> cdbd4ba9917085b279864760ac1771a1a5af8426
import TenantDashboard from "../pages/tenant/TenantDashboard";

import Forbidden from "../pages/errors/Forbidden";
import NotFound from "../pages/errors/NotFound";
import PublicRoomDetail from "../pages/guest/PublicRoomDetail";
import OwnerContacts from "../pages/owner/OwnerContacts";
import TenantRoom from "../pages/tenant/TenantRoom";
import TenantContract from "../pages/tenant/TenantContract";
import TenantProfile from "../pages/tenant/TenantProfile";
import TenantInvoices from "../pages/tenant/TenantInvoices";
import TenantInvoiceDetail from "../pages/tenant/TenantInvoiceDetail";
import TenantMaintenance from "../pages/tenant/TenantMaintenance";
import OwnerRepairs from "../pages/owner/OwnerRepairs";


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
      <Route element={<GuestLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/rooms/:id" element={<PublicRoomDetail />} />
      </Route>

      <Route element={<ProtectedRoute roles={["owner"]} />}>
        <Route path="/owner" element={<OwnerLayout />}>
          <Route index element={<OwnerDashboard />} />

          <Route path="buildings" element={<Buildings />} />
          <Route path="contacts" element={<OwnerContacts />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="rooms/:id" element={<RoomDetail />} />

          <Route path="tenants" element={<Tenants />} />

          <Route path="contracts" element={<Contracts />} />

          <Route path="meters" element={<MeterReadings />} />

          <Route path="invoices" element={<Invoices />} />

          <Route
            path="maintenance"
            element={<Placeholder title="Quản lý sửa chữa" />}
          />

          <Route path="reports" element={<Reports />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={["tenant"]} />}>
        <Route path="/tenant" element={<TenantLayout />}>
          <Route index element={<TenantDashboard />} />
          <Route path="room" element={<TenantRoom />} />
          <Route path="contract" element={<TenantContract />} />
          <Route path="profile" element={<TenantProfile />} /> 

          <Route
            path="room"
            element={<Placeholder title="Phòng của tôi" />}
          />

          <Route
            path="contract"
            element={<Placeholder title="Hợp đồng của tôi" />}
          />

          <Route path="invoices" element={<TenantInvoices />} />
          <Route path="invoices/:id" element={<TenantInvoiceDetail />} />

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

      <Route path="/403" element={<Forbidden />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
