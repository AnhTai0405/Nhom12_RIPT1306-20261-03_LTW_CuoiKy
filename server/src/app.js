
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const authRoutes = require("./routes/authRoutes");
const tenantRoutes = require("./routes/tenantRoutes");
const contractRoutes = require("./routes/contractRoutes");
const meterReadingRoutes = require("./routes/meterReadingRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");

const buildingRoutes = require("./routes/buildingRoutes");
const roomRoutes = require("./routes/roomRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const publicRoutes = require("./routes/publicRoutes");
const contactRoutes = require("./routes/contactRoutes");
const tenantPortalRoutes = require("./routes/tenantPortalRoutes");
const tenantDashboardRoutes = require("./routes/tenantDashboardRoutes");
const maintenanceRoutes = require("./routes/maintenanceRoutes");

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Boarding House API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/tenants", tenantRoutes);
app.use("/api/contracts", contractRoutes);
app.use("/api/meter-readings", meterReadingRoutes);
app.use("/api/invoices", invoiceRoutes);

app.use("/api/buildings", buildingRoutes);
app.use("/api/rooms", roomRoutes);

app.use("/api/public", publicRoutes);
app.use("/api/contacts", contactRoutes);

app.use("/api/tenant", tenantPortalRoutes);
app.use("/api/dashboard/tenant", tenantDashboardRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use("/api/maintenance", maintenanceRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API not found",
  });
});

app.use((err, req, res, next) => {
  console.error(err.message);

  if (res.headersSent) {
    return next(err);
  }

  return res.status(err.status || 500).json({
    success: false,
    message: "Request processing error",
  });
});

module.exports = app;
