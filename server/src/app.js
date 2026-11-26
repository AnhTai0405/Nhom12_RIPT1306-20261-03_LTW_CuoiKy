
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

// Authentication
const authRoutes = require("./routes/authRoutes");

// Module A - Core Management
const tenantRoutes = require("./routes/tenantRoutes");
const contractRoutes = require("./routes/contractRoutes");
const meterReadingRoutes = require("./routes/meterReadingRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");

// Module B - Owner Management
const buildingRoutes = require("./routes/buildingRoutes");
const roomRoutes = require("./routes/roomRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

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

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Boarding House API is running",
  });
});

// Authentication API
app.use("/api/auth", authRoutes);

// Module A APIs
app.use("/api/tenants", tenantRoutes);
app.use("/api/contracts", contractRoutes);
app.use("/api/meter-readings", meterReadingRoutes);
app.use("/api/invoices", invoiceRoutes);

// Module B APIs
app.use("/api/buildings", buildingRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Not Found Middleware
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API not found",
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.message);

  res.status(err.status || 500).json({
    success: false,
    message: "Request processing error",
  });
});

module.exports = app;
