
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchInvoiceOptions,
  createInvoice,
  resetInvoiceOptions,
} from "../../store/invoiceSlice";

const money = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value ?? 0);

const initialDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 7);

  return new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10);
};

export default function CreateInvoiceModal({
  month,
  year,
  onClose,
  onSuccess,
}) {
  const dispatch = useDispatch();

  const {
    contracts,
    optionsLoading,
    optionsError,
    optionsMonth,
    optionsYear,
    creating,
  } = useSelector((state) => state.invoices);

  const [contractId, setContractId] = useState("");
  const [otherFee, setOtherFee] = useState("0");
  const [dueDate, setDueDate] = useState(initialDate);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    dispatch(fetchInvoiceOptions({ month, year }));

    return () => {
      dispatch(resetInvoiceOptions());
    };
  }, [dispatch, month, year]);

  const selected = contracts.find(
    (item) => item._id === contractId
  );

  const fees = selected?.fees;

  const ready =
    !optionsLoading &&
    !optionsError &&
    optionsMonth === month &&
    optionsYear === year;

  const validOtherFee =
    String(otherFee).trim() !== "" &&
    Number.isSafeInteger(Number(otherFee)) &&
    Number(otherFee) >= 0;

  const total =
    (fees?.totalAmount ?? 0) + Number(otherFee || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (creating || !ready) return;

    setError("");

    if (!selected?.canCreate) {
      setError("Vui lòng chọn hợp đồng đủ điều kiện");
      return;
    }

    if (
      !validOtherFee ||
      !Number.isSafeInteger(total)
    ) {
      setError("Phụ phí không hợp lệ");
      return;
    }

    if (
      !dueDate ||
      dueDate < `${year}-${String(month).padStart(2, "0")}-01`
    ) {
      setError("Hạn thanh toán không hợp lệ");
      return;
    }

    try {
      await dispatch(
        createInvoice({
          contractId,
          month,
          year,
          otherFee: Number(otherFee),
          dueDate,
          note: note.trim(),
        })
      ).unwrap();

      onSuccess();
    } catch (err) {
      setError(
        typeof err === "string"
          ? err
          : "Không thể tạo hóa đơn"
      );
    }
  };

  return (
    <div
      className="invoice-overlay"
      onClick={() => !creating && onClose()}
    >
      <section
        className="invoice-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-invoice-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="invoice-modal-header">
          <div>
            <h2 id="create-invoice-title">
              Tạo hóa đơn
            </h2>
            <p>Kỳ thanh toán tháng {month}/{year}</p>
          </div>

          <button
            type="button"
            className="invoice-close"
            aria-label="Đóng"
            disabled={creating}
            onClick={onClose}
          >
            ×
          </button>
        </header>

        {(error || optionsError) && (
          <div className="invoice-error" role="alert">
            {error || optionsError}
          </div>
        )}

        {optionsLoading ? (
          <div className="invoice-empty">
            Đang tải dữ liệu hợp đồng...
          </div>
        ) : (
          <form
            className="invoice-form"
            onSubmit={handleSubmit}
          >
            <label>
              Hợp đồng thuê phòng *

              <select
                value={contractId}
                required
                disabled={creating || !ready}
                onChange={(e) => {
                  setContractId(e.target.value);
                  setError("");
                }}
              >
                <option value="">
                  Chọn hợp đồng
                </option>

                {contracts.map((item) => (
                  <option
                    key={item._id}
                    value={item._id}
                    disabled={!item.canCreate}
                  >
                    {item.roomId?.roomNumber} -{" "}
                    {item.roomId?.buildingId?.name} -{" "}
                    {item.tenantId?.fullName || item.tenantId?.email}
                    {!item.canCreate
                      ? ` (${item.reason})`
                      : ""}
                  </option>
                ))}
              </select>
            </label>

            {ready &&
              !contracts.some((item) => item.canCreate) && (
                <div className="invoice-notice">
                  Không có hợp đồng đủ điều kiện.
                  Hãy kiểm tra hợp đồng và chỉ số
                  điện nước trong kỳ.
                </div>
              )}

            <div className="invoice-form-grid">
              <label>
                Phụ phí (VNĐ)

                <input
                  type="number"
                  min="0"
                  step="1"
                  value={otherFee}
                  disabled={creating}
                  required
                  onChange={(e) =>
                    setOtherFee(e.target.value)
                  }
                />
              </label>

              <label>
                Hạn thanh toán *

                <input
                  type="date"
                  value={dueDate}
                  min={`${year}-${String(month).padStart(2, "0")}-01`}
                  required
                  disabled={creating}
                  onChange={(e) =>
                    setDueDate(e.target.value)
                  }
                />
              </label>
            </div>

            {fees && (
              <div className="invoice-calculation">
                <h3>Chi tiết tính tiền</h3>

                <div>
                  <span>Tiền thuê phòng</span>
                  <strong>{money(fees.roomFee)}</strong>
                </div>

                <div>
                  <span>
                    Tiền điện ({fees.electricityUsage} kWh
                    × {money(fees.electricityPrice)})
                  </span>

                  <strong>
                    {money(fees.electricityFee)}
                  </strong>
                </div>

                <div>
                  <span>
                    Tiền nước ({fees.waterUsage} m³
                    × {money(fees.waterPrice)})
                  </span>

                  <strong>
                    {money(fees.waterFee)}
                  </strong>
                </div>

                <div>
                  <span>Phụ phí</span>
                  <strong>
                    {validOtherFee ? money(otherFee) : "—"}
                  </strong>
                </div>

                <div className="invoice-total">
                  <span>Tổng thanh toán dự kiến</span>
                  <strong>
                    {validOtherFee ? money(total) : "—"}
                  </strong>
                </div>
              </div>
            )}

            <label>
              Ghi chú

              <textarea
                rows={3}
                maxLength={1000}
                value={note}
                disabled={creating}
                placeholder="Nhập ghi chú hóa đơn..."
                onChange={(e) => setNote(e.target.value)}
              />
            </label>

            <div className="invoice-modal-footer">
              <button
                type="button"
                className="invoice-secondary"
                disabled={creating}
                onClick={onClose}
              >
                Hủy bỏ
              </button>

              <button
                type="submit"
                className="invoice-primary"
                disabled={
                  creating ||
                  !ready ||
                  !selected?.canCreate ||
                  !validOtherFee
                }
              >
                {creating
                  ? "Đang tạo..."
                  : "Xác nhận tạo hóa đơn"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
