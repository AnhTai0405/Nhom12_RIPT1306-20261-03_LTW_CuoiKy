const dashboardService = require("../services/dashboardService");

// GET /api/dashboard/owner
const getOwnerDashboard = async (req, res) => {
  try {
    const stats = await dashboardService.getOwnerDashboardStats(
      req.user._id,
      req.query
    );

    return res.status(200).json({
      success: true,
      message: "Lấy thống kê tổng quan chủ trọ thành công",
      data: stats,
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    console.error("getOwnerDashboard error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Lỗi hệ thống khi tổng hợp dữ liệu thống kê",
    });
  }
};

module.exports = {
  getOwnerDashboard,
};