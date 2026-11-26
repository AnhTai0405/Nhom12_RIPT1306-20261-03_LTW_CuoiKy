
import { useEffect, useState, useRef } from "react";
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
  const [mode, setMode] = useState("detail");
  const [newEndDate, setNewEndDate] = useState("");
  const lockedRef = useRef(false);
  const [currentTime, setCurrentTime] = useState(
    () => Date.now()
  );

  const [editForm, setEditForm] = useState({
    monthlyRent: "",
    deposit: "",
    note: "",
  });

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

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, []);

  const canManage = contract?.status === "active";

  const canExpire =
    canManage &&
    new Date(contract.endDate).getTime() <= currentTime;

  const changeMode = (nextMode) => {
    if (lockedRef.current) return;

    setError("");
    setMode(nextMode);
  };

  const submitUpdate = async (data, message) => {
    if (lockedRef.current) return;

    lockedRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      await contractApi.update(contractId, data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Không thể cập nhật hợp đồng"
      );

      return;
    } finally {
      lockedRef.current = false;
      setSubmitting(false);
    }

    onSuccess(message);
  };

  const openRenew = () => {
    const currentEnd = new Date(contract.endDate);
    const date = new Date(
      Math.max(currentEnd.getTime(), Date.now())
    );

    const day = date.getDate();

    date.setDate(1);
    date.setMonth(date.getMonth() + 6);

    const lastDay = new Date(
      date.getFullYear(),
      date.getMonth() + 1,
      0
    ).getDate();

    date.setDate(Math.min(day, lastDay));

    setNewEndDate(localDate(date));
    changeMode("renew");
  };

  const handleRenew = async (e) => {
    e.preventDefault();

    const endDate = new Date(
      `${newEndDate}T00:00:00`
    );

    if (
      Number.isNaN(endDate.getTime()) ||
      endDate <= new Date(contract.endDate) ||
      endDate <= new Date()
    ) {
      setError(
        "Ngày gia hạn phải sau ngày kết thúc hiện tại và ngày hôm nay"
      );

      return;
    }

    await submitUpdate(
      { endDate: endDate.toISOString() },
      "Gia hạn hợp đồng thành công!"
    );
  };

  const openEdit = () => {
    setEditForm({
      monthlyRent: contract.monthlyRent ?? "",
      deposit: contract.deposit ?? 0,
      note: contract.note ?? "",
    });

    changeMode("edit");
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleEdit = async (e) => {
    e.preventDefault();

    const monthlyRent = Number(editForm.monthlyRent);
    const deposit = Number(editForm.deposit);

    if (
      editForm.monthlyRent === "" ||
      !Number.isSafeInteger(monthlyRent) ||
      monthlyRent <= 0
    ) {
      setError("Tiền thuê không hợp lệ");
      return;
    }

    if (
      !Number.isSafeInteger(deposit) ||
      deposit < 0
    ) {
      setError("Tiền cọc không hợp lệ");
      return;
    }

    if (editForm.note.length > 1000) {
      setError("Ghi chú không được vượt quá 1000 ký tự");
      return;
    }

    await submitUpdate(
      {
        monthlyRent,
        deposit,
        note: editForm.note.trim(),
      },
      "Cập nhật hợp đồng thành công!"
    );
  };

  const handleTerminate = async () => {
    if (!canManage) return;

    await submitUpdate(
      { status: "terminated" },
      "Kết thúc hợp đồng thành công!"
    );
  };

  const handleExpire = async () => {
    if (!canExpire) {
      setError("Hợp đồng chưa đến ngày hết hạn");
      return;
    }

    await submitUpdate(
      { status: "expired" },
      "Xác nhận hợp đồng hết hạn thành công!"
    );
  };

  const handleClose = () => {
    if (!lockedRef.current) {
      onClose();
    }
  };

  return (
    <div
      className="contracts-modal-overlay"
      onClick={handleClose}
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

            <p>Thông tin hợp đồng thuê phòng</p>
          </div>

          <button
            type="button"
            className="contracts-close"
            aria-label="Đóng"
            disabled={submitting}
            onClick={handleClose}
          >
            ×
          </button>
        </div>

        {error && (
          <div
            className="contracts-form-error contracts-detail-error"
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
                    {contract.roomId?.area != null
                      ? `${contract.roomId.area} m²`
                      : "—"}
                  </strong>
                </div>

                <div>
                  <span>Địa chỉ</span>
                  <strong>
                    {contract.roomId?.buildingId?.address ||
                      "—"}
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

            {mode === "renew" && (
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
                    onChange={(e) => {
                      setNewEndDate(e.target.value);
                      setError("");
                    }}
                    required
                    disabled={submitting}
                  />
                </label>

                <div className="contracts-form-footer">
                  <button
                    type="button"
                    className="contracts-secondary"
                    disabled={submitting}
                    onClick={() => changeMode("detail")}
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

            {mode === "edit" && (
              <form
                className="contracts-form contracts-renew-form"
                onSubmit={handleEdit}
              >
                <h3>Chỉnh sửa hợp đồng</h3>

                <div className="contracts-form-grid">
                  <label>
                    Tiền thuê/tháng (VNĐ) *

                    <input
                      type="number"
                      name="monthlyRent"
                      value={editForm.monthlyRent}
                      onChange={handleEditChange}
                      min="1"
                      step="1"
                      required
                      disabled={submitting}
                    />
                  </label>

                  <label>
                    Tiền cọc (VNĐ)

                    <input
                      type="number"
                      name="deposit"
                      value={editForm.deposit}
                      onChange={handleEditChange}
                      min="0"
                      step="1"
                      disabled={submitting}
                    />
                  </label>
                </div>

                <label>
                  Ghi chú

                  <textarea
                    name="note"
                    value={editForm.note}
                    onChange={handleEditChange}
                    rows={4}
                    maxLength={1000}
                    disabled={submitting}
                  />
                </label>

                <span className="contracts-note-counter">
                  {editForm.note.length}/1000 ký tự
                </span>

                <div className="contracts-form-footer">
                  <button
                    type="button"
                    className="contracts-secondary"
                    disabled={submitting}
                    onClick={() => changeMode("detail")}
                  >
                    Hủy bỏ
                  </button>

                  <button
                    type="submit"
                    className="contracts-primary"
                    disabled={submitting}
                  >
                    {submitting
                      ? "Đang lưu..."
                      : "Lưu thay đổi"}
                  </button>
                </div>
              </form>
            )}

            {mode === "terminate" && (
              <div className="contracts-confirm-danger">
                <h3>Xác nhận kết thúc hợp đồng</h3>

                <p>
                  Bạn có chắc chắn muốn kết thúc hợp đồng
                  của{" "}
                  <strong>
                    {contract.tenantId?.fullName ||
                      "người thuê"}
                  </strong>{" "}
                  tại phòng{" "}
                  <strong>
                    {contract.roomId?.roomNumber || "—"}
                  </strong>
                  ?
                </p>

                <p>
                  Hợp đồng sẽ chuyển sang trạng thái đã
                  kết thúc. Phòng sẽ được giải phóng nếu
                  không còn hợp đồng hiệu lực hoặc đang chờ
                  hiệu lực và không trong trạng thái bảo trì.
                </p>

                <p>
                  Hợp đồng đã kết thúc không thể chỉnh sửa
                  hoặc gia hạn.
                </p>

                <div className="contracts-form-footer">
                  <button
                    type="button"
                    className="contracts-secondary"
                    disabled={submitting}
                    onClick={() => changeMode("detail")}
                  >
                    Hủy bỏ
                  </button>

                  <button
                    type="button"
                    className="contracts-danger"
                    disabled={submitting}
                    onClick={handleTerminate}
                  >
                    {submitting
                      ? "Đang xử lý..."
                      : "Xác nhận kết thúc"}
                  </button>
                </div>
              </div>
            )}

            {mode === "expire" && (
              <div className="contracts-confirm-warning">
                <h3>Xác nhận hợp đồng hết hạn</h3>

                <p>
                  Hợp đồng này đã đến ngày kết thúc{" "}
                  <strong>
                    {formatDate(contract.endDate)}
                  </strong>
                  .
                </p>

                <p>
                  Sau khi xác nhận, hợp đồng sẽ chuyển sang
                  trạng thái hết hạn và phòng sẽ được giải
                  phóng nếu đủ điều kiện.
                </p>

                <div className="contracts-form-footer">
                  <button
                    type="button"
                    className="contracts-secondary"
                    disabled={submitting}
                    onClick={() => changeMode("detail")}
                  >
                    Hủy bỏ
                  </button>

                  <button
                    type="button"
                    className="contracts-warning"
                    disabled={submitting || !canExpire}
                    onClick={handleExpire}
                  >
                    {submitting
                      ? "Đang xử lý..."
                      : "Xác nhận hết hạn"}
                  </button>
                </div>
              </div>
            )}

            {mode !== "detail" && error && (
              <div
                className="contracts-form-error contracts-detail-error"
                role="alert"
              >
                {error}
              </div>
            )}

            {mode === "detail" && (
              <div className="contracts-form-footer contracts-detail-actions">
                <button
                  type="button"
                  className="contracts-secondary"
                  onClick={handleClose}
                >
                  Đóng
                </button>

                {canManage && (
                  <>
                    <button
                      type="button"
                      className="contracts-secondary"
                      onClick={openEdit}
                    >
                      Chỉnh sửa
                    </button>

                    <button
                      type="button"
                      className="contracts-primary"
                      onClick={openRenew}
                    >
                      Gia hạn hợp đồng
                    </button>

                    {canExpire && (
                      <button
                        type="button"
                        className="contracts-warning"
                        onClick={() => changeMode("expire")}
                      >
                        Xác nhận hết hạn
                      </button>
                    )}

                    <button
                      type="button"
                      className="contracts-danger"
                      onClick={() =>
                        changeMode("terminate")
                      }
                    >
                      Kết thúc hợp đồng
                    </button>
                  </>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="contracts-form-footer">
            <button
              type="button"
              className="contracts-secondary"
              onClick={handleClose}
            >
              Đóng
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
