import { useCallback, useState } from 'react';
import { cancelMaintenance, getMyMaintenance } from '../../api/maintenanceApi';
import useTenantResource from '../../hooks/useTenantResource';
import {
  MAINTENANCE_STATUS_OPTIONS,
  PRIORITY_LABELS,
  formatDateTime,
} from '../../utils/maintenance';
import PageState from '../../components/tenant/PageState';
import MaintenanceForm from '../../components/maintenance/MaintenanceForm';
import MaintenanceStatusBadge from '../../components/maintenance/MaintenanceStatusBadge';
import RequestImages from '../../components/maintenance/RequestImages';
import PublicPagination from '../../components/public/PublicPagination';
import './tenant.css';
import '../../components/maintenance/maintenance.css';

const PAGE_LIMIT = 10;

const TenantMaintenance = () => {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');

  // refreshKey đổi thì fetcher đổi, hook tự tải lại danh sách
  const fetchRequests = useCallback(
    (options) => getMyMaintenance({ status, page, limit: PAGE_LIMIT }, options),
    [status, page, refreshKey]
  );
  const { data, meta, loading, error, reload } = useTenantResource(fetchRequests);

  const refresh = () => setRefreshKey((key) => key + 1);

  const handleCreated = () => {
    setStatus('');
    setPage(1);
    refresh();
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Hủy yêu cầu này? Hành động không thể hoàn tác.')) return;

    setBusyId(id);
    setActionError('');
    try {
      await cancelMaintenance(id);
      // Hủy phần tử cuối của trang > 1 thì lùi một trang
      if (data?.length === 1 && page > 1) setPage((current) => current - 1);
      else refresh();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Không hủy được yêu cầu.');
      refresh(); // trạng thái có thể đã đổi (chủ trọ vừa nhận xử lý)
    } finally {
      setBusyId('');
    }
  };

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
    setPage(1);
  };

  return (
    <section className="tenant-page" aria-labelledby="tenant-maintenance-title">
      <h1 id="tenant-maintenance-title">Yêu cầu sửa chữa</h1>

      <MaintenanceForm onCreated={handleCreated} />

      <h2>Yêu cầu của tôi</h2>
      <div className="tenant-toolbar">
        <label htmlFor="mt-status-filter">Lọc theo trạng thái</label>
        <select id="mt-status-filter" value={status} onChange={handleStatusChange}>
          {MAINTENANCE_STATUS_OPTIONS.map(({ value, label }) => (
            <option key={value || 'all'} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {actionError && (
        <p className="tenant-error" role="alert">
          {actionError}
        </p>
      )}

      <PageState loading={loading} error={error} onRetry={reload}>
        {data && data.length === 0 && (
          <p className="tenant-empty" role="status">
            {status ? 'Không có yêu cầu nào ở trạng thái này.' : 'Bạn chưa gửi yêu cầu sửa chữa nào.'}
          </p>
        )}

        {data && data.length > 0 && (
          <>
            <ul className="mt-list">
              {data.map((request) => (
                <li key={request._id} className="mt-item">
                  <div className="mt-item__head">
                    <strong>{request.title}</strong>
                    <MaintenanceStatusBadge status={request.status} />
                  </div>
                  <p className="mt-item__meta">
                    {request.roomId?.roomNumber ? `Phòng ${request.roomId.roomNumber} · ` : ''}
                    Ưu tiên: {PRIORITY_LABELS[request.priority] ?? request.priority} · Gửi lúc{' '}
                    {formatDateTime(request.createdAt)}
                  </p>
                  <p className="mt-item__text">{request.description}</p>
                  <RequestImages images={request.images} title={request.title} />
                  {request.note && <p className="mt-item__note">Phản hồi của chủ trọ: {request.note}</p>}
                  {request.completedAt && (
                    <p className="mt-item__meta">Hoàn thành lúc {formatDateTime(request.completedAt)}</p>
                  )}
                  {request.status === 'pending' && (
                    <button
                      type="button"
                      className="mt-item__cancel"
                      disabled={busyId === request._id}
                      onClick={() => handleCancel(request._id)}
                    >
                      {busyId === request._id ? 'Đang hủy...' : 'Hủy yêu cầu'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <PublicPagination
              page={page}
              totalPages={meta?.totalPages}
              onChange={setPage}
              label="Phân trang yêu cầu sửa chữa"
            />
          </>
        )}
      </PageState>
    </section>
  );
};

export default TenantMaintenance;