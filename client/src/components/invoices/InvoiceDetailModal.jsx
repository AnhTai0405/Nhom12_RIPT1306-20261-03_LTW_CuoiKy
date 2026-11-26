
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchInvoiceDetail,
  confirmInvoicePayment,
  clearSelectedInvoice,
} from "../../store/invoiceSlice";

import printInvoice from "../../utils/printInvoice";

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

const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
      })
    : "—";

const statusLabels = {
  unpaid: "Chưa thanh toán",
  paid: "Đã thanh toán",
  overdue: "Quá hạn",
};

export default function InvoiceDetailModal({
  invoiceId,
  onClose,
  onSuccess,
}) {
  const dispatch = useDispatch();

  const {
    selectedInvoice,
    detailLoading,
    detailError,
    paying,
  } = useSelector((state) => state.invoices);

  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    dispatch(fetchInvoiceDetail(invoiceId));

    return () => {
      dispatch(clearSelectedInvoice());
    };
  }, [dispatch, invoiceId]);

  const invoice =
    selectedInvoice?._id === invoiceId
      ? selectedInvoice
      : null;

  const handlePayment = async () => {
    if (
      paying ||
      !invoice ||
      invoice.status === "paid"
    ) {
      return;
    }

    setError("");

    try {
      await dispatch(
        confirmInvoicePayment(invoiceId)
      ).unwrap();

      setShowConfirm(false);
      onSuccess();
    } catch (err) {
      setError(
        typeof err === "string"
          ? err
          : "Không thể xác nhận thanh toán"
      );
    }
  };

  const handlePrint = () => {
    if (!invoice || paying) return;

    setError("");

    try {
      printInvoice(invoice);
    } catch (err) {
      setError(
        err.message || "Không thể in hóa đơn"
      );
    }
  };

  return (
    <div
      className="invoice-overlay"
      onClick={() => !paying && onClose()}
    >
      <section
        className="invoice-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="invoice-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="invoice-modal-header">
          <div>
            <h2 id="invoice-detail-title">
              Chi tiết hóa đơn
            </h2>

            <p>
              Thông tin hóa đơn và thanh toán
            </p>
          </div>

          <button
            type="button"
            className="invoice-close"
            aria-label="Đóng"
            disabled={paying}
            onClick={onClose}
          >
            ×
          </button>
        </header>

        {(error || detailError) && (
          <div className="invoice-error" role="alert">
            {error || detailError}
          </div>
        )}

        {detailLoading ? (
          <div className="invoice-empty">
            Đang tải chi tiết hóa đơn...
          </div>
        ) : invoice ? (
          <>
            <div className="invoice-detail-status">
              <span>
                Mã: {invoice._id.slice(-10).toUpperCase()}
              </span>

              <span
                className={`invoice-badge ${invoice.status}`}
              >
                {statusLabels[invoice.status] ||
                  invoice.status}
              </span>
            </div>

            <section className="invoice-detail-section">
              <h3>Thông tin người thuê</h3>

              <div className="invoice-detail-grid">
                <div>
                  <span>Họ và tên</span>

                  <strong>
                    {invoice.tenantId?.fullName || "—"}
                  </strong>
                </div>

                <div>
                  <span>Email</span>

                  <strong>
                    {invoice.tenantId?.email || "—"}
                  </strong>
                </div>

                <div>
                  <span>Số điện thoại</span>

                  <strong>
                    {invoice.tenantId?.phone || "—"}
                  </strong>
                </div>
              </div>
            </section>

            <section className="invoice-detail-section">
              <h3>Thông tin phòng trọ</h3>

              <div className="invoice-detail-grid">
                <div>
                  <span>Số phòng</span>

                  <strong>
                    {invoice.roomId?.roomNumber || "—"}
                  </strong>
                </div>

                <div>
                  <span>Dãy trọ</span>

                  <strong>
                    {invoice.roomId?.buildingId?.name || "—"}
                  </strong>
                </div>

                <div>
                  <span>Địa chỉ</span>

                  <strong>
                    {invoice.roomId?.buildingId?.address || "—"}
                  </strong>
                </div>

                <div>
                  <span>Kỳ hóa đơn</span>

                  <strong>
                    {invoice.month}/{invoice.year}
                  </strong>
                </div>
              </div>
            </section>

            <section className="invoice-calculation">
              <h3>Chi tiết khoản thu</h3>

              {[
                ["Tiền thuê phòng", invoice.roomFee],
                ["Tiền điện", invoice.electricityFee],
                ["Tiền nước", invoice.waterFee],
                ["Phụ phí", invoice.otherFee],
              ].map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{money(value)}</strong>
                </div>
              ))}

              <div className="invoice-total">
                <span>Tổng thanh toán</span>

                <strong>
                  {money(invoice.totalAmount)}
                </strong>
              </div>
            </section>

            <section className="invoice-detail-section">
              <h3>Thông tin thanh toán</h3>

              <div className="invoice-detail-grid">
                <div>
                  <span>Ngày lập hóa đơn</span>

                  <strong>
                    {formatDate(invoice.createdAt)}
                  </strong>
                </div>

                <div>
                  <span>Hạn thanh toán</span>

                  <strong>
                    {formatDate(invoice.dueDate)}
                  </strong>
                </div>

                <div>
                  <span>Thời điểm thanh toán</span>

                  <strong>
                    {formatDateTime(invoice.paidAt)}
                  </strong>
                </div>
              </div>

              <div className="invoice-note">
                <span>Ghi chú</span>

                <p>
                  {invoice.note || "Không có ghi chú"}
                </p>
              </div>
            </section>

            {showConfirm ? (
              <div className="invoice-confirm">
                <h3>Xác nhận đã thu tiền?</h3>

                <p>
                  Bạn xác nhận đã nhận đủ{" "}
                  <strong>
                    {money(invoice.totalAmount)}
                  </strong>{" "}
                  từ người thuê. Hệ thống sẽ ghi nhận
                  thời điểm thanh toán và khóa
                  thao tác xác nhận lại.
                </p>

                <div className="invoice-modal-footer">
                  <button
                    type="button"
                    className="invoice-secondary"
                    disabled={paying}
                    onClick={() => setShowConfirm(false)}
                  >
                    Hủy bỏ
                  </button>

                  <button
                    type="button"
                    className="invoice-green"
                    disabled={paying}
                    onClick={handlePayment}
                  >
                    {paying
                      ? "Đang xử lý..."
                      : "Xác nhận đã thu tiền"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="invoice-modal-footer">
                <button
                  type="button"
                  className="invoice-secondary"
                  onClick={onClose}
                >
                  Đóng
                </button>

                <button
                  type="button"
                  className="invoice-primary"
                  disabled={paying}
                  onClick={handlePrint}
                >
                  In / Xuất PDF
                </button>

                {invoice.status !== "paid" && (
                  <button
                    type="button"
                    className="invoice-green"
                    disabled={paying}
                    onClick={() => {
                      setError("");
                      setShowConfirm(true);
                    }}
                  >
                    Xác nhận thanh toán
                  </button>
                )}
              </div>
            )}
          </>
        ) : null}
      </section>
    </div>
  );
}
