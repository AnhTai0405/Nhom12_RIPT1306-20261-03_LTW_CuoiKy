import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import buildingApi from "../../api/buildingApi";
import roomApi from "../../api/roomApi";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import RoomForm from "../../components/owner/RoomForm";
import RoomStatusBadge from "../../components/owner/RoomStatusBadge";
import "../../styles/owner.css";

const formatVnd = (amount) =>
  `${new Intl.NumberFormat("vi-VN").format(Number(amount || 0))} đ`;

const formatDateTime = (isoString) => {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleString("vi-VN");
};

export default function RoomDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Edit modal state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formFieldErrors, setFormFieldErrors] = useState({});

  // Delete confirm state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadRoomDetail = async () => {
      try {
        const [roomRes, buildingsRes] = await Promise.all([
          roomApi.getById(id, { signal: controller.signal }),
          buildingApi.getAll({ signal: controller.signal }),
        ]);

        setRoom(roomRes.data?.data ?? null);
        setBuildings(buildingsRes.data?.data ?? []);
        setError("");
      } catch (err) {
        if (err.code === "ERR_CANCELED" || err.name === "CanceledError") {
          return;
        }
        setError(
          err.response?.data?.message || "Không thể tải thông tin chi tiết phòng."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadRoomDetail();
    return () => controller.abort();
  }, [id]);

  const handleCloseEdit = useCallback(() => {
    setIsEditOpen(false);
    setFormError("");
    setFormFieldErrors({});
  }, []);

  const handleEditSubmit = async (payload) => {
    setSubmitting(true);
    setFormError("");
    setFormFieldErrors({});
    setFeedback("");

    try {
      const response = await roomApi.update(id, payload);
      setRoom(response.data.data);
      setFeedback("Đã cập nhật thông tin phòng thành công.");
      handleCloseEdit();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Cập nhật phòng thất bại."
      );
      setFormFieldErrors(err.response?.data?.errors || {});
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    setDeleteError("");

    try {
      await roomApi.remove(id);
      navigate("/owner/rooms", { replace: true });
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || "Không thể xóa phòng này."
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <section className="owner-page">
        <div className="owner-card owner-state-box">
          <p>Đang tải chi tiết phòng trọ...</p>
        </div>
      </section>
    );
  }

  if (error || !room) {
    return (
      <section className="owner-page">
        <div className="owner-alert owner-alert-error" role="alert">
          <span>{error || "Không tìm thấy phòng trọ."}</span>
          <Link to="/owner/rooms" className="btn btn-secondary btn-sm">
            Quay lại danh sách
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="owner-page" aria-labelledby="room-detail-page-title">
      <header className="owner-page-header">
        <div>
          <div className="owner-breadcrumb">
            <Link to="/owner/rooms">Quản lý phòng trọ</Link>
            <span>/</span>
            <span>Phòng {room.roomNumber}</span>
          </div>
          <h1 id="room-detail-page-title" className="owner-page-title">
            Chi tiết phòng {room.roomNumber}
          </h1>
          <p className="owner-page-subtitle">
            Thuộc dãy trọ: {room.buildingId?.name || "—"} —{" "}
            {room.buildingId?.address || ""}
          </p>
        </div>

        <div className="owner-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/owner/rooms")}
          >
            &larr; Danh sách phòng
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setFormError("");
              setFormFieldErrors({});
              setIsEditOpen(true);
            }}
          >
            Chỉnh sửa
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={room.status === "occupied"}
            onClick={() => {
              setDeleteError("");
              setIsDeleteOpen(true);
            }}
          >
            Xóa phòng
          </button>
        </div>
      </header>

      {feedback && (
        <div className="owner-alert owner-alert-success" role="status">
          <span>{feedback}</span>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Ẩn thông báo"
            onClick={() => setFeedback("")}
          >
            &times;
          </button>
        </div>
      )}

      <div className="owner-card">
        <div className="modal-body">
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Số phòng</span>
              <span className="detail-value">{room.roomNumber}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Trạng thái hiện tại</span>
              <span className="detail-value">
                <RoomStatusBadge status={room.status} />
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Dãy trọ</span>
              <span className="detail-value">
                {room.buildingId?.name || "—"}
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Vị trí tầng</span>
              <span className="detail-value">Tầng {room.floor ?? 1}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Giá thuê hàng tháng</span>
              <span className="detail-value">
                {formatVnd(room.price)}/tháng
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Diện tích</span>
              <span className="detail-value">{room.area} m²</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Số người ở tối đa</span>
              <span className="detail-value">
                {room.maxOccupants ?? 2} người
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Đơn giá điện / nước của dãy</span>
              <span className="detail-value">
                {formatVnd(room.buildingId?.electricityPrice)}/kWh —{" "}
                {formatVnd(room.buildingId?.waterPrice)}/m³
              </span>
            </div>

            {room.initialMeterReading && (
              <div className="detail-item">
                <span className="detail-label">Chỉ số công tơ ban đầu</span>
                <span className="detail-value">
                  Điện: {room.initialMeterReading.electricity ?? 0} | Nước:{" "}
                  {room.initialMeterReading.water ?? 0}
                </span>
              </div>
            )}

            {room.lastMeterReading && (
              <div className="detail-item">
                <span className="detail-label">Chỉ số công tơ gần nhất</span>
                <span className="detail-value">
                  Điện: {room.lastMeterReading.electricity ?? 0} | Nước:{" "}
                  {room.lastMeterReading.water ?? 0}
                </span>
              </div>
            )}

            <div className="detail-item">
              <span className="detail-label">Cập nhật lần cuối</span>
              <span className="detail-value">
                {formatDateTime(room.updatedAt)}
              </span>
            </div>

            <div className="detail-item detail-item-full">
              <span className="detail-label">Mô tả tiện nghi</span>
              <span className="detail-value">
                {room.description || "Chưa có mô tả chi tiết cho phòng này."}
              </span>
            </div>

            {Array.isArray(room.images) && room.images.length > 0 && (
              <div className="detail-item detail-item-full">
                <span className="detail-label">
                  Hình ảnh phòng ({room.images.length})
                </span>
                <div className="room-image-grid">
                  {room.images.map((url, index) => (
                    <a
                      key={`${url}-${index}`}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="room-image-card"
                    >
                      <img src={url} alt={`Phòng ${room.roomNumber} - ${index + 1}`} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {isEditOpen && (
        <RoomForm
          key={room._id}
          buildings={buildings}
          initialData={room}
          submitting={submitting}
          serverError={formError}
          serverFieldErrors={formFieldErrors}
          onSubmit={handleEditSubmit}
          onCancel={handleCloseEdit}
        />
      )}

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Xác nhận xóa phòng trọ"
        message={`Bạn có chắc chắn muốn xóa phòng "${room.roomNumber}" không? Thao tác này không thể hoàn tác.`}
        confirmText="Xóa phòng"
        loading={deleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </section>
  );
}