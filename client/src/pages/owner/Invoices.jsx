
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchInvoices,
  clearInvoiceMessages,
  resetInvoices,
} from "../../store/invoiceSlice";

import CreateInvoiceModal from "../../components/invoices/CreateInvoiceModal";
import InvoiceDetailModal from "../../components/invoices/InvoiceDetailModal";

import "../../styles/invoices.css";

const statusLabels = {
  unpaid: "Chưa thanh toán",
  paid: "Đã thanh toán",
  overdue: "Quá hạn",
};

const money = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value ?? 0);

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
      })
    : "—";

const initialPeriod = () => {
  const date = new Date();

  return {
    month: date.getMonth() + 1,
    year: date.getFullYear(),
  };
};

export default function Invoices() {
  const dispatch = useDispatch();

  const {
    invoices,
    loading,
    error,
    success,
  } = useSelector((state) => state.invoices);

  const [period, setPeriod] = useState(initialPeriod);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [buildingId, setBuildingId] = useState("all");

  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const { month, year } = period;

  useEffect(() => {
    dispatch(fetchInvoices({ month, year }));
  }, [dispatch, month, year]);

  useEffect(() => {
    return () => {
      dispatch(resetInvoices());
    };
  }, [dispatch]);

  const currentInvoices = useMemo(
    () =>
      invoices.filter(
        (item) =>
          item.month === month &&
          item.year === year
      ),
    [invoices, month, year]
  );

  const buildings = useMemo(() => {
    const map = new Map();

    for (const invoice of currentInvoices) {
      const building = invoice.roomId?.buildingId;

      if (building?._id) {
        map.set(building._id, building);
      }
    }

    return [...map.values()];
  }, [currentInvoices]);

  const statistics = useMemo(() => {
    const result = {
      total: 0,
      paid: 0,
      unpaid: 0,
      overdue: 0,
      paidCount: 0,
      unpaidCount: 0,
      overdueCount: 0,
    };

    for (const invoice of currentInvoices) {
      const amount = invoice.totalAmount || 0;

      result.total += amount;

      if (invoice.status === "paid") {
        result.paid += amount;
        result.paidCount++;
      } else {
        result.unpaid += amount;
        result.unpaidCount++;
      }

      if (invoice.status === "overdue") {
        result.overdue += amount;
        result.overdueCount++;
      }
    }

    return result;
  }, [currentInvoices]);

  const filteredInvoices = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    return currentInvoices.filter((invoice) => {
      const matchesKeyword = [
        invoice._id,
        invoice.roomId?.roomNumber,
        invoice.roomId?.buildingId?.name,
        invoice.tenantId?.fullName,
        invoice.tenantId?.email,
        invoice.tenantId?.phone,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(search)
      );

      const matchesStatus =
        status === "all" ||
        invoice.status === status;

      const matchesBuilding =
        buildingId === "all" ||
        invoice.roomId?.buildingId?._id === buildingId;

      return (
        matchesKeyword &&
        matchesStatus &&
        matchesBuilding
      );
    });
  }, [currentInvoices, keyword, status, buildingId]);

  const paymentRate =
    statistics.total > 0
      ? Math.round(
          statistics.paid / statistics.total * 100
        )
      : 0;

  const reload = () => {
    dispatch(fetchInvoices({ month, year }));
  };

  const changePeriod = (field, value) => {
    dispatch(clearInvoiceMessages());
    setBuildingId("all");

    setPeriod((previous) => ({
      ...previous,
      [field]: Number(value),
    }));
  };

  const handleCreateSuccess = () => {
    setShowCreate(false);
    setKeyword("");
    setStatus("all");
    setBuildingId("all");
    reload();
  };

  const handlePaymentSuccess = () => {
    reload();
  };

  return (
    <div className="invoice-page">
      <header className="invoice-heading">
        <div>
          <span className="invoice-eyebrow">
            QUẢN LÝ TÀI CHÍNH
          </span>

          <h1>Quản lý hóa đơn</h1>

          <p>
            Theo dõi hóa đơn và thanh toán tiền thuê phòng
          </p>
        </div>

        <div className="invoice-actions">
          <button
            type="button"
            className="invoice-secondary"
            disabled={loading}
            onClick={reload}
          >
            Làm mới
          </button>

          <button
            type="button"
            className="invoice-primary"
            onClick={() => {
              dispatch(clearInvoiceMessages());
              setShowCreate(true);
            }}
          >
            + Tạo hóa đơn
          </button>
        </div>
      </header>

      {success && (
        <div className="invoice-success" role="status">
          {success}
        </div>
      )}

      <section className="invoice-stats">
        {[
          {
            label: "Tổng giá trị hóa đơn",
            value: statistics.total,
            description: `${currentInvoices.length} hóa đơn`,
            type: "total",
          },
          {
            label: "Đã thu",
            value: statistics.paid,
            description: `${statistics.paidCount} hóa đơn`,
            type: "paid",
          },
          {
            label: "Chưa thu",
            value: statistics.unpaid,
            description: `${statistics.unpaidCount} hóa đơn`,
            type: "unpaid",
          },
          {
            label: "Quá hạn",
            value: statistics.overdue,
            description: `${statistics.overdueCount} hóa đơn`,
            type: "overdue",
          },
        ].map((item) => (
          <article
            key={item.type}
            className={`invoice-stat ${item.type}`}
          >
            <span>{item.label}</span>
            <strong>{money(item.value)}</strong>
            <small>{item.description}</small>
          </article>
        ))}
      </section>

      <section className="invoice-progress-card">
        <div className="invoice-progress-heading">
          <div>
            <h3>Tiến độ thu tiền trong kỳ</h3>
            <p>
              Tháng {month}/{year}
            </p>
          </div>

          <strong>{paymentRate}%</strong>
        </div>

        <div
          className="invoice-progress-track"
          role="progressbar"
          aria-label="Tỷ lệ thu tiền"
          aria-valuenow={paymentRate}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div style={{ width: `${paymentRate}%` }} />
        </div>

        <div className="invoice-progress-caption">
          <span>Đã thu: {money(statistics.paid)}</span>
          <span>Còn lại: {money(statistics.unpaid)}</span>
        </div>
      </section>

      <section className="invoice-card">
        <div className="invoice-card-heading">
          <h2>Danh sách hóa đơn</h2>

          <span className="invoice-period">
            Tháng {month}/{year}
          </span>
        </div>

        <div className="invoice-filters">
          <label>
            Tháng

            <select
              value={month}
              onChange={(e) =>
                changePeriod("month", e.target.value)
              }
            >
              {Array.from(
                { length: 12 },
                (_, index) => index + 1
              ).map((item) => (
                <option key={item} value={item}>
                  Tháng {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            Năm

            <select
              value={year}
              onChange={(e) =>
                changePeriod("year", e.target.value)
              }
            >
              {Array.from(
                { length: 101 },
                (_, index) => 2000 + index
              ).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            Dãy trọ

            <select
              value={buildingId}
              onChange={(e) =>
                setBuildingId(e.target.value)
              }
            >
              <option value="all">Tất cả dãy trọ</option>

              {buildings.map((building) => (
                <option
                  key={building._id}
                  value={building._id}
                >
                  {building.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Trạng thái

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
            >
              <option value="all">Tất cả</option>
              <option value="unpaid">
                Chưa thanh toán
              </option>
              <option value="paid">
                Đã thanh toán
              </option>
              <option value="overdue">
                Quá hạn
              </option>
            </select>
          </label>

          <label>
            Tìm kiếm

            <input
              type="search"
              value={keyword}
              placeholder="Phòng, người thuê..."
              onChange={(e) =>
                setKeyword(e.target.value)
              }
            />
          </label>
        </div>

        {loading ? (
          <div className="invoice-empty">
            Đang tải danh sách hóa đơn...
          </div>
        ) : error ? (
          <div className="invoice-empty">
            <div className="invoice-error" role="alert">
              {error}
            </div>

            <button
              type="button"
              className="invoice-primary"
              onClick={reload}
            >
              Thử lại
            </button>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="invoice-empty">
            <h3>Không tìm thấy hóa đơn</h3>

            <p>
              Hãy thay đổi bộ lọc hoặc tạo hóa đơn mới.
            </p>
          </div>
        ) : (
          <div className="invoice-table-wrapper">
            <table className="invoice-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Mã hóa đơn</th>
                  <th>Phòng trọ</th>
                  <th>Người thuê</th>
                  <th>Tổng tiền</th>
                  <th>Hạn thanh toán</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredInvoices.map((invoice, index) => (
                  <tr key={invoice._id}>
                    <td>{index + 1}</td>

                    <td className="invoice-id">
                      #{invoice._id.slice(-8).toUpperCase()}
                    </td>

                    <td>
                      <strong>
                        {invoice.roomId?.roomNumber || "—"}
                      </strong>

                      <small>
                        {invoice.roomId?.buildingId?.name || "—"}
                      </small>
                    </td>

                    <td>
                      <strong>
                        {invoice.tenantId?.fullName || "—"}
                      </strong>

                      <small>
                        {invoice.tenantId?.email || "—"}
                      </small>
                    </td>

                    <td className="invoice-money">
                      {money(invoice.totalAmount)}
                    </td>

                    <td>
                      {formatDate(invoice.dueDate)}
                    </td>

                    <td>
                      <span
                        className={`invoice-badge ${invoice.status}`}
                      >
                        {statusLabels[invoice.status] ||
                          invoice.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="invoice-link"
                        onClick={() => {
                          dispatch(clearInvoiceMessages());
                          setSelectedId(invoice._id);
                        }}
                      >
                        Xem chi tiết
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <footer className="invoice-card-footer">
            Hiển thị {filteredInvoices.length}/
            {currentInvoices.length} hóa đơn
          </footer>
        )}
      </section>

      {showCreate && (
        <CreateInvoiceModal
          month={month}
          year={year}
          onClose={() => setShowCreate(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {selectedId && (
        <InvoiceDetailModal
          key={selectedId}
          invoiceId={selectedId}
          onClose={() => setSelectedId(null)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}
