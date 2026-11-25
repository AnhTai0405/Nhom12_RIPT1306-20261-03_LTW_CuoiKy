import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import buildingApi from "../../api/buildingApi";
import roomApi from "../../api/roomApi";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import RoomFilters from "../../components/owner/RoomFilters";
import RoomForm from "../../components/owner/RoomForm";
import RoomTable from "../../components/owner/RoomTable";
import "../../styles/owner.css";

const INITIAL_FILTERS = {
  q: "",
  buildingId: "",
  status: "",
};

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formFieldErrors, setFormFieldErrors] = useState({});

  // Delete confirm state
  const [deletingTarget, setDeletingTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handleReload = useCallback(() => {
    setLoading(true);
    setError("");
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadData = async () => {
      try {
        const [roomsRes, buildingsRes] = await Promise.all([
          roomApi.getAll({}, { signal: controller.signal }),
          buildingApi.getAll({ signal: controller.signal }),
        ]);

        setRooms(roomsRes.data?.data ?? []);
        setBuildings(buildingsRes.data?.data ?? []);
        setError("");
      } catch (err) {
        if (err.code === "ERR_CANCELED" || err.name === "CanceledError") {
          return;
        }
        setError(
          err.response?.data?.message ||
            "Không thể tải danh sách phòng trọ. Vui lòng thử lại."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadData();
    return () => controller.abort();
  }, [reloadKey]);

  const handleFilterChange = useCallback((field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  const filteredRooms = useMemo(() => {
    const keyword = filters.q.trim().toLowerCase();

    return rooms.filter((room) => {
      if (
        filters.buildingId &&
        room.buildingId?._id !== filters.buildingId
      ) {
        return false;
      }

      if (filters.status && room.status !== filters.status) {
        return false;
      }

      if (keyword) {
        const matchNumber = room.roomNumber?.toLowerCase().includes(keyword);
        const matchDesc = room.description?.toLowerCase().includes(keyword);
        if (!matchNumber && !matchDesc) return false;
      }

      return true;
    });
  }, [rooms, filters]);

  const summary = useMemo(() => {
    const total = rooms.length;
    const available = rooms.filter((r) => r.status === "available").length;
    const occupied = rooms.filter((r) => r.status === "occupied").length;
    const maintenance = rooms.filter((r) => r.status === "maintenance").length;
    return { total, available, occupied, maintenance };
  }, [rooms]);

  const handleOpenCreate = () => {
    setEditingRoom(null);
    setFormError("");
    setFormFieldErrors({});
    setIsFormOpen(true);
  };

  const handleOpenEdit = (room) => {
    setEditingRoom(room);
    setFormError("");
    setFormFieldErrors({});
    setIsFormOpen(true);
  };

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setEditingRoom(null);
    setFormError("");
    setFormFieldErrors({});
  }, []);

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    setFormError("");
    setFormFieldErrors({});
    setFeedback("");

    try {
      if (editingRoom?._id) {
        const response = await roomApi.update(editingRoom._id, payload);
        const updated = response.data.data;
        setRooms((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
        setFeedback(`Đã cập nhật phòng "${updated.roomNumber}".`);
      } else {
        const response = await roomApi.create(payload);
        const created = response.data.data;
        setRooms((prev) => [created, ...prev]);
        setFeedback(`Đã tạo phòng "${created.roomNumber}".`);
      }
      handleCloseForm();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Lưu thông tin phòng thất bại."
      );
      setFormFieldErrors(err.response?.data?.errors || {});
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDelete = (room) => {
    setDeletingTarget(room);
    setDeleteError("");
  };

  const handleCloseDelete = useCallback(() => {
    setDeletingTarget(null);
    setDeleteError("");
  }, []);

  const handleConfirmDelete = async () => {
    if (!deletingTarget?._id) return;

    setDeleting(true);
    setDeleteError("");
    setFeedback("");

    try {
      await roomApi.remove(deletingTarget._id);
      setRooms((prev) =>
        prev.filter((item) => item._id !== deletingTarget._id)
      );
      setFeedback(`Đã xóa phòng "${deletingTarget.roomNumber}".`);
      handleCloseDelete();
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || "Không thể xóa phòng trọ này."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="owner-page" aria-labelledby="rooms-page-title">
      <header className="owner-page-header">
        <div>
          <h1 id="rooms-page-title" className="owner-page-title">
            Quản lý phòng trọ
          </h1>
          <p className="owner-page-subtitle">
            Quản lý giá thuê, diện tích, trạng thái phòng và thông tin chi tiết từng phòng.
          </p>
        </div>

        <div className="owner-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading}
            onClick={handleReload}
          >
            Tải lại
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={buildings.length === 0}
            onClick={handleOpenCreate}
          >
            + Thêm phòng trọ
          </button>
        </div>
      </header>

      <div className="owner-summary-grid">
        <article className="owner-summary-card">
          <span className="owner-summary-label">Tổng số phòng</span>
          <strong className="owner-summary-value">{summary.total}</strong>
        </article>
        <article className="owner-summary-card">
          <span className="owner-summary-label">Còn trống</span>
          <strong className="owner-summary-value">{summary.available}</strong>
        </article>
        <article className="owner-summary-card">
          <span className="owner-summary-label">Đang thuê</span>
          <strong className="owner-summary-value">{summary.occupied}</strong>
        </article>
        <article className="owner-summary-card">
          <span className="owner-summary-label">Đang sửa chữa</span>
          <strong className="owner-summary-value">{summary.maintenance}</strong>
        </article>
      </div>

      {!loading && buildings.length === 0 && (
        <div className="owner-alert owner-alert-error">
          <span>
            Bạn chưa có dãy trọ nào. Hãy tạo ít nhất 1 dãy trọ trước khi thêm phòng.
          </span>
          <Link to="/owner/buildings" className="btn btn-primary btn-sm">
            Đi tới Dãy trọ
          </Link>
        </div>
      )}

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

      {error && (
        <div className="owner-alert owner-alert-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleReload}
          >
            Thử lại
          </button>
        </div>
      )}

      <RoomFilters
        buildings={buildings}
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <div className="owner-card">
        {loading ? (
          <div className="owner-state-box">
            <p>Đang tải danh sách phòng trọ...</p>
          </div>
        ) : rooms.length === 0 ? (
          <div className="owner-state-box">
            <h3>Chưa có phòng trọ nào</h3>
            <p>
              Thêm phòng đầu tiên để bắt đầu quản lý giá thuê, điện nước và hợp đồng.
            </p>
            {buildings.length > 0 && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleOpenCreate}
              >
                + Thêm phòng đầu tiên
              </button>
            )}
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="owner-state-box">
            <h3>Không tìm thấy phòng phù hợp</h3>
            <p>Thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc.</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetFilters}
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <RoomTable
            rooms={filteredRooms}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
          />
        )}
      </div>

      {isFormOpen && (
        <RoomForm
          key={editingRoom?._id || "create-room"}
          buildings={buildings}
          initialData={editingRoom}
          submitting={submitting}
          serverError={formError}
          serverFieldErrors={formFieldErrors}
          onSubmit={handleFormSubmit}
          onCancel={handleCloseForm}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingTarget)}
        title="Xác nhận xóa phòng trọ"
        message={
          deletingTarget
            ? `Bạn có chắc chắn muốn xóa phòng "${deletingTarget.roomNumber}" không? Thao tác này không thể hoàn tác.`
            : ""
        }
        confirmText="Xóa phòng"
        loading={deleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
      />
    </section>
  );
}