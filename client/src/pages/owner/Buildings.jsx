import { useCallback, useEffect, useMemo, useState } from "react";
import buildingApi from "../../api/buildingApi";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import BuildingForm from "../../components/owner/BuildingForm";
import BuildingTable from "../../components/owner/BuildingTable";
import "../../styles/owner.css";

const formatVnd = (amount) =>
  `${new Intl.NumberFormat("vi-VN").format(Number(amount || 0))} đ`;

const formatDateTime = (isoString) => {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleString("vi-VN");
};

export default function Buildings() {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formFieldErrors, setFormFieldErrors] = useState({});

  // Detail modal state
  const [detailBuilding, setDetailBuilding] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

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

    const loadBuildings = async () => {
      try {
        const response = await buildingApi.getAll({
          signal: controller.signal,
        });
        setBuildings(response.data?.data ?? []);
        setError("");
      } catch (err) {
        if (err.code === "ERR_CANCELED" || err.name === "CanceledError") {
          return;
        }
        setError(
          err.response?.data?.message ||
            "Không thể tải danh sách dãy trọ. Vui lòng thử lại."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadBuildings();
    return () => controller.abort();
  }, [reloadKey]);

  const summary = useMemo(() => {
    const totalBuildings = buildings.length;
    const activeBuildings = buildings.filter((b) => b.isActive).length;
    const totalRooms = buildings.reduce(
      (sum, b) => sum + Number(b.roomCount || 0),
      0
    );
    return { totalBuildings, activeBuildings, totalRooms };
  }, [buildings]);

  const handleOpenCreate = () => {
    setEditingBuilding(null);
    setFormError("");
    setFormFieldErrors({});
    setIsFormOpen(true);
  };

  const handleOpenEdit = (building) => {
    setEditingBuilding(building);
    setFormError("");
    setFormFieldErrors({});
    setIsFormOpen(true);
  };

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setEditingBuilding(null);
    setFormError("");
    setFormFieldErrors({});
  }, []);

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    setFormError("");
    setFormFieldErrors({});
    setFeedback("");

    try {
      if (editingBuilding?._id) {
        const response = await buildingApi.update(editingBuilding._id, payload);
        const updated = response.data.data;
        setBuildings((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
        setFeedback(`Đã cập nhật dãy trọ "${updated.name}".`);
      } else {
        const response = await buildingApi.create(payload);
        const created = response.data.data;
        setBuildings((prev) => [created, ...prev]);
        setFeedback(`Đã tạo dãy trọ "${created.name}".`);
      }
      handleCloseForm();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Lưu dãy trọ thất bại. Vui lòng thử lại."
      );
      setFormFieldErrors(err.response?.data?.errors || {});
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDetail = async (id) => {
    setDetailLoading(true);
    setDetailError("");
    setDetailBuilding({});

    try {
      const response = await buildingApi.getById(id);
      setDetailBuilding(response.data.data);
    } catch (err) {
      setDetailError(
        err.response?.data?.message || "Không thể tải chi tiết dãy trọ."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleOpenDelete = (building) => {
    setDeletingTarget(building);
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
      await buildingApi.remove(deletingTarget._id);
      setBuildings((prev) =>
        prev.filter((item) => item._id !== deletingTarget._id)
      );
      setFeedback(`Đã xóa dãy trọ "${deletingTarget.name}".`);
      handleCloseDelete();
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || "Xóa dãy trọ thất bại."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="owner-page" aria-labelledby="buildings-page-title">
      <header className="owner-page-header">
        <div>
          <h1 id="buildings-page-title" className="owner-page-title">
            Quản lý dãy trọ
          </h1>
          <p className="owner-page-subtitle">
            Quản lý thông tin địa chỉ, đơn giá điện nước và số lượng phòng theo từng dãy.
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
            onClick={handleOpenCreate}
          >
            + Thêm dãy trọ
          </button>
        </div>
      </header>

      <div className="owner-summary-grid">
        <article className="owner-summary-card">
          <span className="owner-summary-label">Tổng số dãy trọ</span>
          <strong className="owner-summary-value">{summary.totalBuildings}</strong>
        </article>
        <article className="owner-summary-card">
          <span className="owner-summary-label">Đang hoạt động</span>
          <strong className="owner-summary-value">{summary.activeBuildings}</strong>
        </article>
        <article className="owner-summary-card">
          <span className="owner-summary-label">Tổng số phòng</span>
          <strong className="owner-summary-value">{summary.totalRooms}</strong>
        </article>
      </div>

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

      <div className="owner-card">
        {loading ? (
          <div className="owner-state-box">
            <p>Đang tải danh sách dãy trọ...</p>
          </div>
        ) : buildings.length === 0 ? (
          <div className="owner-state-box">
            <h3>Chưa có dãy trọ nào</h3>
            <p>
              Bắt đầu bằng cách thêm dãy trọ đầu tiên để cấu hình đơn giá điện nước và tạo phòng.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleOpenCreate}
            >
              + Thêm dãy trọ đầu tiên
            </button>
          </div>
        ) : (
          <BuildingTable
            buildings={buildings}
            onView={handleViewDetail}
            onEdit={handleOpenEdit}
            onDelete={handleOpenDelete}
          />
        )}
      </div>

      {isFormOpen && (
        <BuildingForm
          key={editingBuilding?._id || "create-building"}
          initialData={editingBuilding}
          submitting={submitting}
          serverError={formError}
          serverFieldErrors={formFieldErrors}
          onSubmit={handleFormSubmit}
          onCancel={handleCloseForm}
        />
      )}

      {detailBuilding && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="building-detail-title"
          onClick={() => setDetailBuilding(null)}
        >
          <div
            className="modal-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <h2 id="building-detail-title">Chi tiết dãy trọ</h2>
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Đóng chi tiết"
                onClick={() => setDetailBuilding(null)}
              >
                &times;
              </button>
            </div>

            <div className="modal-body">
              {detailLoading ? (
                <p>Đang tải thông tin chi tiết...</p>
              ) : detailError ? (
                <div className="owner-alert owner-alert-error">
                  <span>{detailError}</span>
                </div>
              ) : (
                <div className="detail-grid">
                  <div className="detail-item detail-item-full">
                    <span className="detail-label">Tên dãy trọ</span>
                    <span className="detail-value">{detailBuilding.name}</span>
                  </div>
                  <div className="detail-item detail-item-full">
                    <span className="detail-label">Địa chỉ</span>
                    <span className="detail-value">{detailBuilding.address}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Đơn giá điện</span>
                    <span className="detail-value">
                      {formatVnd(detailBuilding.electricityPrice)}/kWh
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Đơn giá nước</span>
                    <span className="detail-value">
                      {formatVnd(detailBuilding.waterPrice)}/m³
                    </span>
                  </div>
                  {detailBuilding.serviceFee !== undefined && (
                    <div className="detail-item">
                      <span className="detail-label">Phí dịch vụ</span>
                      <span className="detail-value">
                        {formatVnd(detailBuilding.serviceFee)}/tháng
                      </span>
                    </div>
                  )}
                  <div className="detail-item">
                    <span className="detail-label">Số phòng hiện có</span>
                    <span className="detail-value">
                      {detailBuilding.roomCount ?? 0} phòng
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Trạng thái</span>
                    <span className="detail-value">
                      {detailBuilding.isActive ? "Đang hoạt động" : "Tạm ngưng"}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Cập nhật gần nhất</span>
                    <span className="detail-value">
                      {formatDateTime(detailBuilding.updatedAt)}
                    </span>
                  </div>
                  <div className="detail-item detail-item-full">
                    <span className="detail-label">Mô tả</span>
                    <span className="detail-value">
                      {detailBuilding.description || "Không có mô tả"}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDetailBuilding(null)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingTarget)}
        title="Xác nhận xóa dãy trọ"
        message={
          deletingTarget
            ? `Bạn có chắc chắn muốn xóa dãy trọ "${deletingTarget.name}" không? Thao tác này không thể hoàn tác.`
            : ""
        }
        confirmText="Xóa dãy trọ"
        loading={deleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
      />
    </section>
  );
}