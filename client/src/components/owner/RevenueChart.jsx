import { useMemo, useState } from "react";

const formatVnd = (amount) =>
  `${new Intl.NumberFormat("vi-VN").format(Number(amount || 0))} đ`;

const formatShortVnd = (amount) => {
  const num = Number(amount || 0);
  if (num === 0) return "0";
  if (num >= 1_000_000) {
    const millions = num / 1_000_000;
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}tr`;
  }
  if (num >= 1_000) {
    return `${Math.round(num / 1_000)}k`;
  }
  return String(num);
};

export default function RevenueChart({ monthlyRevenue = [], year }) {
  const [selectedMonth, setSelectedMonth] = useState(
    () => new Date().getMonth() + 1
  );

  const maxTotal = useMemo(() => {
    const highest = monthlyRevenue.reduce(
      (max, item) => Math.max(max, Number(item.totalBilled || 0)),
      0
    );
    return highest > 0 ? highest : 1;
  }, [monthlyRevenue]);

  const hasAnyInvoice = useMemo(
    () => monthlyRevenue.some((item) => Number(item.totalBilled || 0) > 0),
    [monthlyRevenue]
  );

  const activeMonthData = useMemo(
    () =>
      monthlyRevenue.find((item) => item.month === selectedMonth) ||
      monthlyRevenue[0] || {
        month: selectedMonth,
        paidRevenue: 0,
        unpaidAmount: 0,
        overdueAmount: 0,
        totalBilled: 0,
        invoiceCount: 0,
      },
    [monthlyRevenue, selectedMonth]
  );

  return (
    <div className="owner-card chart-card">
      <div className="chart-header">
        <div>
          <h2 className="chart-title">
            Biểu đồ doanh thu & công nợ 12 tháng ({year})
          </h2>
          <p className="chart-subtitle">
            Bấm vào từng cột tháng để xem chi tiết số tiền đã thu, chưa thu và quá hạn.
          </p>
        </div>

        <div className="chart-legend" aria-label="Chú thích biểu đồ">
          <span className="chart-legend-item">
            <span className="chart-dot chart-dot-paid" /> Đã thu
          </span>
          <span className="chart-legend-item">
            <span className="chart-dot chart-dot-unpaid" /> Chưa thu
          </span>
          <span className="chart-legend-item">
            <span className="chart-dot chart-dot-overdue" /> Quá hạn
          </span>
        </div>
      </div>

      <div className="chart-inspector" role="status">
        <strong>Tháng {activeMonthData.month}/{year}:</strong>
        <span>
          Đã thu:{" "}
          <strong className="text-success">
            {formatVnd(activeMonthData.paidRevenue)}
          </strong>
        </span>
        <span>
          Chưa thu:{" "}
          <strong className="text-warning">
            {formatVnd(activeMonthData.unpaidAmount)}
          </strong>
        </span>
        <span>
          Quá hạn:{" "}
          <strong className="text-danger">
            {formatVnd(activeMonthData.overdueAmount)}
          </strong>
        </span>
        <span>({activeMonthData.invoiceCount} hóa đơn)</span>
      </div>

      {!hasAnyInvoice ? (
        <div className="owner-state-box">
          <h3>Chưa có dữ liệu hóa đơn trong năm {year}</h3>
          <p>
            Khi phát sinh hóa đơn hàng tháng, biểu đồ doanh thu 12 tháng sẽ tự động cập nhật tại đây.
          </p>
        </div>
      ) : (
        <div className="chart-scroll">
          <div
            className="chart-bars-grid"
            role="list"
            aria-label={`Doanh thu 12 tháng năm ${year}`}
          >
            {monthlyRevenue.map((item) => {
              const paidPct = Math.round(
                (Number(item.paidRevenue || 0) / maxTotal) * 100
              );
              const unpaidPct = Math.round(
                (Number(item.unpaidAmount || 0) / maxTotal) * 100
              );
              const overduePct = Math.round(
                (Number(item.overdueAmount || 0) / maxTotal) * 100
              );
              const isSelected = item.month === selectedMonth;

              return (
                <button
                  key={item.month}
                  type="button"
                  role="listitem"
                  className={`chart-col-btn ${
                    isSelected ? "chart-col-btn-active" : ""
                  }`}
                  onClick={() => setSelectedMonth(item.month)}
                  aria-label={`Tháng ${item.month}: tổng ${formatVnd(item.totalBilled)}`}
                >
                  <span className="chart-col-top-label">
                    {formatShortVnd(item.totalBilled)}
                  </span>

                  <div className="chart-col-track">
                    {overduePct > 0 && (
                      <div
                        className="chart-segment chart-segment-overdue"
                        style={{ height: `${Math.max(overduePct, 3)}%` }}
                        title={`Quá hạn: ${formatVnd(item.overdueAmount)}`}
                      />
                    )}
                    {unpaidPct > 0 && (
                      <div
                        className="chart-segment chart-segment-unpaid"
                        style={{ height: `${Math.max(unpaidPct, 3)}%` }}
                        title={`Chưa thu: ${formatVnd(item.unpaidAmount)}`}
                      />
                    )}
                    {paidPct > 0 && (
                      <div
                        className="chart-segment chart-segment-paid"
                        style={{ height: `${Math.max(paidPct, 3)}%` }}
                        title={`Đã thu: ${formatVnd(item.paidRevenue)}`}
                      />
                    )}
                  </div>

                  <span className="chart-col-month">T{item.month}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}