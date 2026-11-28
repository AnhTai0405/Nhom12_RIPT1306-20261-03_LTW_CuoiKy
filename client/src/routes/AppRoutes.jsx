import { Routes, Route } from "react-router-dom";

import Home from "../pages/guest/Home";
import Login from "../pages/guest/Login";
import Register from "../pages/guest/Register";
import PublicRoomDetail from "../pages/guest/PublicRoomDetail";

import OwnerDashboard from "../pages/owner/OwnerDashboard";
import Buildings from "../pages/owner/Buildings";
import Rooms from "../pages/owner/Rooms";
import RoomDetail from "../pages/owner/RoomDetail";
import Tenants from "../pages/owner/Tenants";
import Contracts from "../pages/owner/Contracts";
import MeterReadings from "../pages/owner/MeterReadings";
import Invoices from "../pages/owner/Invoices";
import Reports from "../pages/owner/Reports";
import OwnerContacts from "../pages/owner/OwnerContacts";
import OwnerRepairs from "../pages/owner/OwnerRepairs";

import TenantDashboard from "../pages/tenant/TenantDashboard";
import TenantRentalRequests from "../pages/tenant/TenantRentalRequests";
import TenantRoom from "../pages/tenant/TenantRoom";
import TenantContract from "../pages/tenant/TenantContract";
import TenantProfile from "../pages/tenant/TenantProfile";
import TenantInvoices from "../pages/tenant/TenantInvoices";
import TenantInvoiceDetail from "../pages/tenant/TenantInvoiceDetail";
import TenantMaintenance from "../pages/tenant/TenantMaintenance";

import Forbidden from "../pages/errors/Forbidden";
import NotFound from "../pages/errors/NotFound";

import ProtectedRoute from "./ProtectedRoute";
import GuestLayout from "../layouts/GuestLayout";
import OwnerLayout from "../layouts/OwnerLayout";
import TenantLayout from "../layouts/TenantLayout";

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
          <Route path="rooms" element={<Rooms />} />
          <Route path="rooms/:id" element={<RoomDetail />} />
          <Route path="tenants" element={<Tenants />} />
          <Route path="contracts" element={<Contracts />} />
          <Route path="meters" element={<MeterReadings />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="maintenance" element={<OwnerRepairs />} />
          <Route path="reports" element={<Reports />} />
          <Route path="contacts" element={<OwnerContacts />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={["tenant"]} />}>
        <Route path="/tenant" element={<TenantLayout />}>
          <Route index element={<TenantDashboard />} />
          <Route path="find-room" element={<Home />} />
          <Route path="rental-requests" element={<TenantRentalRequests />} />
          <Route path="find-room/:id" element={<PublicRoomDetail />} />
          <Route path="room" element={<TenantRoom />} />
          <Route path="contract" element={<TenantContract />} />
          <Route path="invoices" element={<TenantInvoices />} />
          <Route path="invoices/:id" element={<TenantInvoiceDetail />} />
          <Route path="maintenance" element={<TenantMaintenance />} />
          <Route path="profile" element={<TenantProfile />} />
        </Route>
      </Route>

      <Route path="/403" element={<Forbidden />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}