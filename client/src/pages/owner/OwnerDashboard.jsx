import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import buildingApi from "../../api/buildingApi";
import dashboardApi from "../../api/dashboardApi";
import RevenueChart from "../../components/owner/RevenueChart";
import useFetch from "../../hooks/useFetch";
import "../../styles/owner.css";

const formatVnd = (amount) =>
  `${new Intl.NumberFormat("vi-VN").format(Number(amount || 0))} đ`;

const formatDate = (isoString) => {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleDateString("vi-VN");
};

const EMPTY_OVERVIEW = {
  totalBuildings: 0,
  activeBuildings: 0,
  totalRooms: 0,
  availableRooms: 0,
  occupiedRooms: 0,
  maintenanceRooms: 0,
  occupancyRate: 0,
  activeContracts: 0,
  pendingContracts: 0,
  pendingMaintenance: 0,
  processingMaintenance: 0,
  paidRevenueAllTime: 0,
  paidRevenueYear: 0,
  unpaidDebt: 0,
  overdueDebt: 0,
  unpaidInvoiceCount: 0,
  overdueInvoiceCount: 0,
};

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = [CURRENT_YEAR - 1, CURRENT_YEAR, CURRENT_YEAR + 1];

export default function OwnerDashboard() {
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);

  const queryParams = useMemo(() => {
    const params = { year: selectedYear };
    if (selectedBuildingId) params.buildingId = selectedBuildingId;
    return params;
  }, [selectedBuildingId, selectedYear]);

  const requestKey = useMemo(
    () => `owner-dashboard::${JSON.stringify(queryParams)}`,
    [queryParams]
  );

  const fetchStats = useCallback(
    async (signal) => {
      const response = await dashboardApi.getOwnerStats(queryParams, {
        signal,
      });
      return response.data?.data ?? null;
    },
    [queryParams]
  );

  const fetchBuildings = useCallback(async (signal) => {
    const response = await buildingApi.getAll({ signal });
    return response.data?.data ?? [];
  }, []);

  const {
    data: stats,
    loading,
    error,
    refetch,
  } = useFetch(fetchStats, {
    requestKey,
    initialData: null,
  });

  const { data: buildings } = useFetch(fetchBuildings, {
    requestKey: "dashboard-buildings",
    initialData: [],
  });

  const overview = stats?.overview ?? EMPTY_OVERVIEW;
  const monthlyRevenue = stats?.monthlyRevenue ?? [];
  const recentUnpaidInvoices = stats?.recentUnpaidInvoices ?? [];
  const expiringContracts = stats?.expiringContracts ?? [];

  return (
    <section className="owner-page" aria-labelledby="owner-dashboard-title">
      <header className="owner-page-header">
        <div>
          <h1 id="owner-dashboard-title" className="owner-page-title">
            Tổng quan vận hành nhà trọ
          </h1>
          <p className="owner-page-subtitle">
            Theo dõi tỷ lệ lấp đầy phòng, doanh thu thực thu, công nợ và hợp đồng sắp hết hạn.
          </p>
        </div>

        <div className="owner-actions">
          <select
            aria-label="Lọc theo dãy trọ"
            className="form-input form-input-compact"
            value={selectedBuildingId}
            onChange={(e) => setSelectedBuildingId(e.target.value)}
          >
            <option value="">Tất cả dãy trọ</option>
            {buildings.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Chọn năm thống kê"
            className="form-input form-input-compact"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
            {YEAR_OPTIONS.map((y) => (
              <option key={y} value={y}>
                Năm {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading}
            onClick={refetch}
          >
            Làm mới
          </button>
        </div>
      </header>

      {error && (
        <div className="owner-alert owner-alert-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={refetch}
          >
            Thử lại
          </button>
        </div>
      )}

      {loading && !stats ? (
        <div className="owner-card owner-state-box">
          <p>Đang tổng hợp dữ liệu vận hành...</p>
        </div>
      ) : (
        <>
          <div className="owner-summary-grid">
            <article className="owner-summary-card">
              <span className="owner-summary-label">Dãy trọ & Tổng phòng</span>
              <strong className="owner-summary-value">
                {overview.totalBuildings} dãy / {overview.totalRooms} phòng
              </strong>
              <p className="owner-summary-meta">
                Tỷ lệ lấp đầy: <strong>{overview.occupancyRate}%</strong>
              </p>
              <div className="occupancy-bar" aria-hidden="true">
                <div
                  className="occupancy-bar-fill"
                  style={{ width: `${Math.min(overview.occupancyRate, 100)}%` }}
                />
              </div>
            </article>

            <article className="owner-summary-card">
              <span className="owner-summary-label">Tình trạng phòng</span>
              <strong className="owner-summary-value">
                {overview.occupiedRooms} đang thuê
              </strong>
              <p className="owner-summary-meta">
                Trống: <strong>{overview.availableRooms}</strong> &bull; Sửa chữa:{" "}
                <strong>{overview.maintenanceRooms}</strong>
              </p>
            </article>

            <article className="owner-summary-card">
              <span className="owner-summary-label">
                Doanh thu đã thu ({selectedYear})
              </span>
              <strong className="owner-summary-value text-success">
                {formatVnd(overview.paidRevenueYear)}
              </strong>
              <p className="owner-summary-meta">
                Lũy kế toàn thời gian: {formatVnd(overview.paidRevenueAllTime)}
              </p>
            </article>

            <article className="owner-summary-card">
              <span className="owner-summary-label">Công nợ chưa thu</span>
              <strong className="owner-summary-value text-danger">
                {formatVnd(overview.unpaidDebt + overview.overdueDebt)}
              </strong>
              <p className="owner-summary-meta">
                Chưa thu: {overview.unpaidInvoiceCount} &bull; Quá hạn:{" "}
                {overview.overdueInvoiceCount}
              </p>
            </article>

            <article className="owner-summary-card">
              <span className="owner-summary-label">Hợp đồng & Bảo trì</span>
              <strong className="owner-summary-value">
                {overview.activeContracts} HĐ hiệu lực
              </strong>
              <p className="owner-summary-meta">
                Sửa chữa chờ xử lý:{" "}
                <strong>
                  {overview.pendingMaintenance + overview.processingMaintenance}
                </strong>
              </p>
            </article>
          </div>

          <RevenueChart monthlyRevenue={monthlyRevenue} year={selectedYear} />

          <div className="dashboard-panels-grid">
            <div className="owner-card">
              <div className="modal-header">
                <h2>Hóa đơn cần thu gần đây</h2>
                <Link to="/owner/invoices" className="btn btn-secondary btn-sm">
                  Tất cả hóa đơn
                </Link>
              </div>

              {recentUnpaidInvoices.length === 0 ? (
                <div className="owner-state-box">
                  <p>Không có hóa đơn chưa thanh toán hoặc quá hạn.</p>
                </div>
              ) : (
                <div className="owner-table-wrapper">
                  <table className="owner-table owner-table-compact">
                    <thead>
                      <tr>
                        <th>Phòng</th>
                        <th>Người thuê</th>
                        <th>Kỳ</th>
                        <th>Số tiền</th>
                        <th>Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentUnpaidInvoices.map((inv) => (
                        <tr key={inv._id}>
                          <td>
                            <strong>{inv.roomId?.roomNumber || "—"}</strong>
                            <div className="owner-cell-sub">
                              {inv.roomId?.buildingId?.name || ""}
                            </div>
                          </td>
                          <td>{inv.tenantId?.fullName || "—"}</td>
                          <td>
                            T{inv.month}/{inv.year}
                          </td>
                          <td>{formatVnd(inv.totalAmount)}</td>
                          <td>
                            <span
                              className={`status-badge ${
                                inv.status === "overdue"
                                  ? "status-badge-overdue"
                                  : "status-badge-maintenance"
                              }`}
                            >
                              {inv.status === "overdue" ? "Quá hạn" : "Chưa thu"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="owner-card">
              <div className="modal-header">
                <h2>Hợp đồng sắp hết hạn (30 ngày)</h2>
                <Link
                  to="/owner/contracts"
                  className="btn btn-secondary btn-sm"
                >
                  Quản lý HĐ
                </Link>
              </div>

              {expiringContracts.length === 0 ? (
                <div className="owner-state-box">
                  <p>Không có hợp đồng nào sắp hết hạn trong 30 ngày tới.</p>
                </div>
              ) : (
                <div className="owner-table-wrapper">
                  <table className="owner-table owner-table-compact">
                    <thead>
                      <tr>
                        <th>Phòng</th>
                        <th>Người thuê</th>
                        <th>Ngày hết hạn</th>
                        <th>Giá thuê</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expiringContracts.map((contract) => (
                        <tr key={contract._id}>
                          <td>
                            <strong>
                              {contract.roomId?.roomNumber || "—"}
                            </strong>
                            <div className="owner-cell-sub">
                              {contract.roomId?.buildingId?.name || ""}
                            </div>
                          </td>
                          <td>
                            <div>{contract.tenantId?.fullName || "—"}</div>
                            <div className="owner-cell-sub">
                              {contract.tenantId?.phone || ""}
                            </div>
                          </td>
                          <td>{formatDate(contract.endDate)}</td>
                          <td>{formatVnd(contract.monthlyRent)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="owner-card quick-links-bar">
            <span>Thao tác nhanh:</span>
            <Link to="/owner/buildings" className="btn btn-secondary btn-sm">
              Quản lý dãy trọ
            </Link>
            <Link to="/owner/rooms" className="btn btn-secondary btn-sm">
              Quản lý phòng trọ
            </Link>
            <Link to="/owner/reports" className="btn btn-primary btn-sm">
              Xem báo cáo chi tiết 12 tháng
            </Link>
          </div>
        </>
      )}
    </section>
  );
}