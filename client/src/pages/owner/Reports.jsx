import { useCallback, useMemo, useState } from "react";
import buildingApi from "../../api/buildingApi";
import dashboardApi from "../../api/dashboardApi";
import RevenueChart from "../../components/owner/RevenueChart";
import useFetch from "../../hooks/useFetch";
import "../../styles/owner.css";

const formatVnd = (amount) =>
  `${new Intl.NumberFormat("vi-VN").format(Number(amount || 0))} đ`;

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = [CURRENT_YEAR - 1, CURRENT_YEAR, CURRENT_YEAR + 1];

export default function Reports() {
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);

  const queryParams = useMemo(() => {
    const params = { year: selectedYear };
    if (selectedBuildingId) params.buildingId = selectedBuildingId;
    return params;
  }, [selectedBuildingId, selectedYear]);

  const requestKey = useMemo(
    () => `owner-reports::${JSON.stringify(queryParams)}`,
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
    requestKey: "reports-buildings",
    initialData: [],
  });

  const monthlyRevenue = useMemo(
    () => stats?.monthlyRevenue ?? [],
    [stats?.monthlyRevenue]
  );

  const yearTotals = useMemo(() => {
    return monthlyRevenue.reduce(
      (acc, item) => ({
        invoiceCount: acc.invoiceCount + Number(item.invoiceCount || 0),
        paidRevenue: acc.paidRevenue + Number(item.paidRevenue || 0),
        unpaidAmount: acc.unpaidAmount + Number(item.unpaidAmount || 0),
        overdueAmount: acc.overdueAmount + Number(item.overdueAmount || 0),
        totalBilled: acc.totalBilled + Number(item.totalBilled || 0),
      }),
      {
        invoiceCount: 0,
        paidRevenue: 0,
        unpaidAmount: 0,
        overdueAmount: 0,
        totalBilled: 0,
      }
    );
  }, [monthlyRevenue]);

  const collectionRate =
    yearTotals.totalBilled > 0
      ? ((yearTotals.paidRevenue / yearTotals.totalBilled) * 100).toFixed(1)
      : "0.0";

  return (
    <section className="owner-page" aria-labelledby="owner-reports-title">
      <header className="owner-page-header">
        <div>
          <h1 id="owner-reports-title" className="owner-page-title">
            Thống kê doanh thu & công nợ
          </h1>
          <p className="owner-page-subtitle">
            Báo cáo chi tiết từng tháng trong năm theo từng dãy trọ hoặc toàn hệ thống.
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
            aria-label="Chọn năm báo cáo"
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
            Tải lại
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
          <p>Đang tải báo cáo thống kê...</p>
        </div>
      ) : (
        <>
          <div className="owner-summary-grid">
            <article className="owner-summary-card">
              <span className="owner-summary-label">
                Tổng phát sinh ({selectedYear})
              </span>
              <strong className="owner-summary-value">
                {formatVnd(yearTotals.totalBilled)}
              </strong>
            </article>
            <article className="owner-summary-card">
              <span className="owner-summary-label">Thực thu ({selectedYear})</span>
              <strong className="owner-summary-value text-success">
                {formatVnd(yearTotals.paidRevenue)}
              </strong>
            </article>
            <article className="owner-summary-card">
              <span className="owner-summary-label">Còn nợ / Quá hạn</span>
              <strong className="owner-summary-value text-danger">
                {formatVnd(yearTotals.unpaidAmount + yearTotals.overdueAmount)}
              </strong>
            </article>
            <article className="owner-summary-card">
              <span className="owner-summary-label">Tỷ lệ thu hồi</span>
              <strong className="owner-summary-value">{collectionRate}%</strong>
            </article>
          </div>

          <RevenueChart monthlyRevenue={monthlyRevenue} year={selectedYear} />

          <div className="owner-card">
            <div className="modal-header">
              <h2>Bảng quyết toán chi tiết 12 tháng ({selectedYear})</h2>
            </div>

            <div className="owner-table-wrapper">
              <table className="owner-table">
                <thead>
                  <tr>
                    <th>Tháng</th>
                    <th>Số hóa đơn</th>
                    <th>Đã thu</th>
                    <th>Chưa thu</th>
                    <th>Quá hạn</th>
                    <th>Tổng phát sinh</th>
                    <th>Tỷ lệ thu</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyRevenue.map((item) => {
                    const rate =
                      item.totalBilled > 0
                        ? ((item.paidRevenue / item.totalBilled) * 100).toFixed(1)
                        : "0.0";

                    return (
                      <tr key={item.month}>
                        <td>
                          <strong>Tháng {item.month}</strong>
                        </td>
                        <td>{item.invoiceCount}</td>
                        <td className="text-success">
                          {formatVnd(item.paidRevenue)}
                        </td>
                        <td className="text-warning">
                          {formatVnd(item.unpaidAmount)}
                        </td>
                        <td className="text-danger">
                          {formatVnd(item.overdueAmount)}
                        </td>
                        <td>
                          <strong>{formatVnd(item.totalBilled)}</strong>
                        </td>
                        <td>{rate}%</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="owner-table-total-row">
                    <td>
                      <strong>Tổng cộng năm {selectedYear}</strong>
                    </td>
                    <td>
                      <strong>{yearTotals.invoiceCount}</strong>
                    </td>
                    <td className="text-success">
                      <strong>{formatVnd(yearTotals.paidRevenue)}</strong>
                    </td>
                    <td className="text-warning">
                      <strong>{formatVnd(yearTotals.unpaidAmount)}</strong>
                    </td>
                    <td className="text-danger">
                      <strong>{formatVnd(yearTotals.overdueAmount)}</strong>
                    </td>
                    <td>
                      <strong>{formatVnd(yearTotals.totalBilled)}</strong>
                    </td>
                    <td>
                      <strong>{collectionRate}%</strong>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}