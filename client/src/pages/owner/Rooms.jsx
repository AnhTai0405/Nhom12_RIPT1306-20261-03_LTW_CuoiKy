import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import buildingApi from "../../api/buildingApi";
import roomApi from "../../api/roomApi";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Pagination from "../../components/common/Pagination";
import RoomFilters from "../../components/owner/RoomFilters";
import RoomForm from "../../components/owner/RoomForm";
import RoomTable from "../../components/owner/RoomTable";
import useFetch from "../../hooks/useFetch";
import "../../styles/owner.css";

const INITIAL_FILTERS = {
  q: "",
  buildingId: "",
  status: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

const INITIAL_ROOMS_PAYLOAD = {
  rooms: [],
  pagination: {
    page: 1,
    limit: 8,
    totalItems: 0,
    totalPages: 0,
  },
  summary: {
    total: 0,
    available: 0,
    occupied: 0,
    maintenance: 0,
  },
};

export default function Rooms() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(8);
  const [feedback, setFeedback] = useState("");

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

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(filters.q.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [filters.q]);

  const queryParams = useMemo(() => {
    const params = {
      page,
      limit,
      sort: filters.sort,
    };

    if (debouncedQuery) params.q = debouncedQuery;
    if (filters.buildingId) params.buildingId = filters.buildingId;
    if (filters.status) params.status = filters.status;
    if (filters.minPrice !== "") params.minPrice = filters.minPrice;
    if (filters.maxPrice !== "") params.maxPrice = filters.maxPrice;

    return params;
  }, [
    page,
    limit,
    filters.sort,
    filters.buildingId,
    filters.status,
    filters.minPrice,
    filters.maxPrice,
    debouncedQuery,
  ]);

  const requestKey = useMemo(() => JSON.stringify(queryParams), [queryParams]);

  const fetchRooms = useCallback(
    async (signal) => {
      const response = await roomApi.getAll(queryParams, { signal });
      return {
        rooms: response.data?.data ?? [],
        pagination: response.data?.pagination ?? INITIAL_ROOMS_PAYLOAD.pagination,
        summary: response.data?.summary ?? INITIAL_ROOMS_PAYLOAD.summary,
      };
    },
    [queryParams]
  );

  const fetchBuildings = useCallback(async (signal) => {
    const response = await buildingApi.getAll({ signal });
    return response.data?.data ?? [];
  }, []);

  const {
    data: roomResult,
    loading,
    error,
    refetch: refetchRooms,
  } = useFetch(fetchRooms, {
    requestKey,
    initialData: INITIAL_ROOMS_PAYLOAD,
  });

  const { data: buildings, loading: buildingsLoading } = useFetch(
    fetchBuildings,
    {
      requestKey: "owner-buildings",
      initialData: [],
    }
  );

  const rooms = roomResult?.rooms ?? [];
  const pagination = roomResult?.pagination ?? INITIAL_ROOMS_PAYLOAD.pagination;
  const summary = roomResult?.summary ?? INITIAL_ROOMS_PAYLOAD.summary;

  const hasActiveFilters =
    Boolean(debouncedQuery) ||
    Boolean(filters.buildingId) ||
    Boolean(filters.status) ||
    filters.minPrice !== "" ||
    filters.maxPrice !== "" ||
    filters.sort !== "newest";

  const handleFilterChange = useCallback((field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (field !== "q") {
      setPage(1);
    }
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setDebouncedQuery("");
    setPage(1);
  }, []);

  const handleLimitChange = useCallback((nextLimit) => {
    setLimit(nextLimit);
    setPage(1);
  }, []);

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
        setFeedback(`Đã cập nhật phòng "${updated.roomNumber}".`);
      } else {
        const response = await roomApi.create(payload);
        const created = response.data.data;
        setPage(1);
        setFeedback(`Đã tạo phòng "${created.roomNumber}".`);
      }
      handleCloseForm();
      refetchRooms();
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
      setFeedback(`Đã xóa phòng "${deletingTarget.roomNumber}".`);
      handleCloseDelete();
      refetchRooms();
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
            Lọc nhanh theo dãy trọ, trạng thái, khoảng giá và quản lý từng phòng.
          </p>
        </div>

        <div className="owner-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading}
            onClick={refetchRooms}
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

      {!buildingsLoading && buildings.length === 0 && (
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
            onClick={refetchRooms}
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
          hasActiveFilters ? (
            <div className="owner-state-box">
              <h3>Không tìm thấy phòng phù hợp</h3>
              <p>Thử điều chỉnh từ khóa, khoảng giá hoặc xóa bộ lọc hiện tại.</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleResetFilters}
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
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
          )
        ) : (
          <>
            <RoomTable
              rooms={rooms}
              onEdit={handleOpenEdit}
              onDelete={handleOpenDelete}
            />
            <Pagination
              page={pagination.page}
              limit={pagination.limit}
              totalItems={pagination.totalItems}
              totalPages={pagination.totalPages}
              disabled={loading}
              onPageChange={setPage}
              onLimitChange={handleLimitChange}
            />
          </>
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