
import { useEffect, useState } from "react";
import contractApi from "../../api/contractApi";

const statusLabels = {
  pending: "Chờ hiệu lực",
  active: "Đang hiệu lực",
  expired: "Hết hạn",
  terminated: "Đã kết thúc",
};

const formatMoney = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value ?? 0);

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("vi-VN")
    : "—";

const localDate = (value) => {
  const date = new Date(value);

  return new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 10);
};

export default function ContractDetailModal({
  contractId,
  onClose,
  onSuccess,
}) {
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showRenew, setShowRenew] = useState(false);
  const [newEndDate, setNewEndDate] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadDetail = async () => {
      try {
        const response =
          await contractApi.getById(contractId);

        if (!cancelled) {
          setContract(response.data.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Không thể tải chi tiết hợp đồng"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDetail();

    return () => {
      cancelled = true;
    };
  }, [contractId]);

  const openRenew = () => {
    const date = new Date(contract.endDate);

    date.setMonth(date.getMonth() + 6);

    setNewEndDate(localDate(date));
    setShowRenew(true);
    setError("");
  };

  const handleRenew = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setError("");

    const endDate = new Date(
      `${newEndDate}T00:00:00`
    );

    if (
      Number.isNaN(endDate.getTime()) ||
      endDate <= new Date(contract.endDate) ||
      endDate <= new Date()
    ) {
      setError(
        "Ngày gia hạn phải sau ngày kết thúc hiện tại"
      );

      return;
    }

    setSubmitting(true);

    try {
      await contractApi.update(contractId, {
        endDate: endDate.toISOString(),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Không thể gia hạn hợp đồng"
      );

      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    onSuccess("Gia hạn hợp đồng thành công!");
  };

  return (
    <div
      className="contracts-modal-overlay"
      onClick={() => !submitting && onClose()}
    >
      <section
        className="contracts-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contract-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="contracts-modal-header">
          <div>
            <h2 id="contract-detail-title">
              Chi tiết hợp đồng
            </h2>

            <p>
              Thông tin hợp đồng thuê phòng
            </p>
          </div>

          <button
            type="button"
            className="contracts-close"
            aria-label="Đóng"
            disabled={submitting}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {error && (
          <div
            className="contracts-form-error"
            role="alert"
          >
            {error}
          </div>
        )}

        {loading ? (
          <p className="contracts-message">
            Đang tải thông tin hợp đồng...
          </p>
        ) : contract ? (
          <>
            <div className="contracts-detail-status">
              <span>Trạng thái hợp đồng</span>

              <span
                className={`contracts-badge ${contract.status}`}
              >
                {statusLabels[contract.status] ||
                  contract.status}
              </span>
            </div>

            <div className="contracts-detail-section">
              <h3>Thông tin người thuê</h3>

              <div className="contracts-detail-grid">
                <div>
                  <span>Họ và tên</span>
                  <strong>
                    {contract.tenantId?.fullName || "—"}
                  </strong>
                </div>

                <div>
                  <span>Email</span>
                  <strong>
                    {contract.tenantId?.email || "—"}
                  </strong>
                </div>

                <div>
                  <span>Số điện thoại</span>
                  <strong>
                    {contract.tenantId?.phone ||
                      "Chưa cập nhật"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="contracts-detail-section">
              <h3>Thông tin phòng trọ</h3>

              <div className="contracts-detail-grid">
                <div>
                  <span>Số phòng</span>
                  <strong>
                    {contract.roomId?.roomNumber || "—"}
                  </strong>
                </div>

                <div>
                  <span>Dãy trọ</span>
                  <strong>
                    {contract.roomId?.buildingId?.name ||
                      "—"}
                  </strong>
                </div>

                <div>
                  <span>Diện tích</span>
                  <strong>
                    {contract.roomId?.area ?? "—"} m²
                  </strong>
                </div>

                <div>
                  <span>Địa chỉ</span>
                  <strong>
                    {contract.roomId?.buildingId
                      ?.address || "—"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="contracts-detail-section">
              <h3>Thông tin hợp đồng</h3>

              <div className="contracts-detail-grid">
                <div>
                  <span>Ngày bắt đầu</span>
                  <strong>
                    {formatDate(contract.startDate)}
                  </strong>
                </div>

                <div>
                  <span>Ngày kết thúc</span>
                  <strong>
                    {formatDate(contract.endDate)}
                  </strong>
                </div>

                <div>
                  <span>Tiền thuê/tháng</span>
                  <strong className="contracts-money">
                    {formatMoney(contract.monthlyRent)}
                  </strong>
                </div>

                <div>
                  <span>Tiền cọc</span>
                  <strong>
                    {formatMoney(contract.deposit)}
                  </strong>
                </div>
              </div>

              <div className="contracts-detail-note">
                <span>Ghi chú</span>

                <p>
                  {contract.note || "Không có ghi chú"}
                </p>
              </div>
            </div>

            {showRenew && (
              <form
                className="contracts-form contracts-renew-form"
                onSubmit={handleRenew}
              >
                <h3>Gia hạn hợp đồng</h3>

                <label>
                  Ngày kết thúc hiện tại

                  <input
                    value={formatDate(contract.endDate)}
                    disabled
                  />
                </label>

                <label>
                  Ngày kết thúc mới *

                  <input
                    type="date"
                    value={newEndDate}
                    onChange={(e) =>
                      setNewEndDate(e.target.value)
                    }
                    required
                    disabled={submitting}
                  />
                </label>

                <div className="contracts-form-footer">
                  <button
                    type="button"
                    className="contracts-secondary"
                    disabled={submitting}
                    onClick={() => {
                      setShowRenew(false);
                      setError("");
                    }}
                  >
                    Hủy gia hạn
                  </button>

                  <button
                    type="submit"
                    className="contracts-primary"
                    disabled={submitting}
                  >
                    {submitting
                      ? "Đang gia hạn..."
                      : "Xác nhận gia hạn"}
                  </button>
                </div>
              </form>
            )}

            {!showRenew && (
              <div className="contracts-form-footer">
                <button
                  type="button"
                  className="contracts-secondary"
                  onClick={onClose}
                >
                  Đóng
                </button>

                {contract.status === "active" && (
                  <button
                    type="button"
                    className="contracts-primary"
                    onClick={openRenew}
                  >
                    Gia hạn hợp đồng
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
