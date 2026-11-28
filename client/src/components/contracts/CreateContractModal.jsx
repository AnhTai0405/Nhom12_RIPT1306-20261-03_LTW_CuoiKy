
import { useEffect, useState } from "react";
import contractApi from "../../api/contractApi";

const localDate = (date) => {
  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 10);
};

export default function CreateContractModal({
  onClose,
  onSuccess,
  initialRoomId = "",
  initialTenantEmail = "",
}) {
  const [today] = useState(() => new Date());

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState(() => {
    const nextYear = new Date(today.getTime());

    nextYear.setFullYear(nextYear.getFullYear() + 1);

    return {
      roomId: "",
      tenantEmail: initialTenantEmail,
      startDate: localDate(today),
      endDate: localDate(nextYear),
      monthlyRent: "",
      deposit: "",
      note: "",
    };
  });

  useEffect(() => {
    let cancelled = false;

    const loadRooms = async () => {
      try {
        const response = await contractApi.getOptions();

        if (!cancelled) {
          const availableRooms = response.data.data.rooms || [];
          setRooms(availableRooms);

          if (initialRoomId) {
            const selectedRoom = availableRooms.find(
              (room) => room._id === initialRoomId
            );

            if (selectedRoom) {
              setForm((prev) => ({
                ...prev,
                roomId: selectedRoom._id,
                monthlyRent: selectedRoom.price,
                deposit: selectedRoom.price,
              }));
            } else {
              setError("Phòng được yêu cầu không còn trống.");
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Không thể tải danh sách phòng trống"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadRooms();

    return () => {
      cancelled = true;
    };
  }, [initialRoomId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setError("");

    if (name === "roomId") {
      const room = rooms.find(
        (item) => item._id === value
      );

      setForm((prev) => ({
        ...prev,
        roomId: value,
        monthlyRent: room?.price ?? "",
        deposit: room?.price ?? "",
      }));

      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setError("");

    const monthlyRent = Number(form.monthlyRent);
    const deposit = Number(form.deposit);

    const start = new Date(
      `${form.startDate}T00:00:00`
    );

    const end = new Date(
      `${form.endDate}T00:00:00`
    );

    if (!form.roomId) {
      setError("Vui lòng chọn phòng trọ");
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.tenantEmail.trim()
      )
    ) {
      setError("Email người thuê không hợp lệ");
      return;
    }

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start >= end ||
      start > new Date() ||
      end <= new Date()
    ) {
      setError("Thời hạn hợp đồng không hợp lệ");
      return;
    }

    if (
      !Number.isSafeInteger(monthlyRent) ||
      monthlyRent <= 0 ||
      !Number.isSafeInteger(deposit) ||
      deposit < 0
    ) {
      setError("Tiền thuê hoặc tiền cọc không hợp lệ");
      return;
    }

    setSubmitting(true);

    try {
      await contractApi.create({
        roomId: form.roomId,
        tenantEmail: form.tenantEmail
          .trim()
          .toLowerCase(),
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        monthlyRent,
        deposit,
        note: form.note.trim(),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Không thể tạo hợp đồng"
      );

      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    onSuccess();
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
        aria-labelledby="create-contract-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="contracts-modal-header">
          <div>
            <h2 id="create-contract-title">
              Tạo hợp đồng thuê phòng
            </h2>
            <p>
              Điền thông tin để tạo hợp đồng mới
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

        {loading ? (
          <p className="contracts-message">
            Đang tải danh sách phòng trống...
          </p>
        ) : (
          <form
            className="contracts-form"
            onSubmit={handleSubmit}
          >
            {error && (
              <div
                className="contracts-form-error"
                role="alert"
              >
                {error}
              </div>
            )}

            {rooms.length === 0 && (
              <div className="contracts-form-notice">
                Hiện tại không có phòng trống.
                Vui lòng bổ sung hoặc giải phóng phòng
                trước khi tạo hợp đồng.
              </div>
            )}

            <label>
              Phòng trọ *
              <select
                name="roomId"
                value={form.roomId}
                onChange={handleChange}
                required
                disabled={submitting}
              >
                <option value="">
                  Chọn phòng trống
                </option>

                {rooms.map((room) => (
                  <option
                    key={room._id}
                    value={room._id}
                  >
                    {room.roomNumber} -{" "}
                    {room.buildingId?.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Email người thuê *
              <input
                type="email"
                name="tenantEmail"
                value={form.tenantEmail}
                onChange={handleChange}
                placeholder="tenant@example.com"
                required
                disabled={submitting}
              />
            </label>

            <div className="contracts-form-grid">
              <label>
                Ngày bắt đầu *
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  max={localDate(today)}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                />
              </label>

              <label>
                Ngày kết thúc *
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                />
              </label>

              <label>
                Tiền thuê/tháng (VNĐ) *
                <input
                  type="number"
                  name="monthlyRent"
                  value={form.monthlyRent}
                  min="1"
                  step="1"
                  onChange={handleChange}
                  required
                  disabled={submitting}
                />
              </label>

              <label>
                Tiền cọc (VNĐ)
                <input
                  type="number"
                  name="deposit"
                  value={form.deposit}
                  min="0"
                  step="1"
                  onChange={handleChange}
                  disabled={submitting}
                />
              </label>
            </div>

            <label>
              Ghi chú
              <textarea
                name="note"
                value={form.note}
                onChange={handleChange}
                placeholder="Nhập ghi chú hợp đồng..."
                rows={4}
                maxLength={1000}
                disabled={submitting}
              />
            </label>

            <div className="contracts-form-footer">
              <button
                type="button"
                className="contracts-secondary"
                onClick={onClose}
                disabled={submitting}
              >
                Hủy bỏ
              </button>

              <button
                type="submit"
                className="contracts-primary"
                disabled={
                  submitting || rooms.length === 0
                }
              >
                {submitting
                  ? "Đang tạo..."
                  : "Tạo hợp đồng"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
