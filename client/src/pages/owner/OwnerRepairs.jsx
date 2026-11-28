import { useCallback, useState } from 'react';
import { getOwnerMaintenance, updateMaintenanceStatus } from '../../api/maintenanceApi';
import useTenantResource from '../../hooks/useTenantResource';
import { MAINTENANCE_STATUS_OPTIONS, PRIORITY_OPTIONS } from '../../utils/maintenance';
import PageState from '../../components/tenant/PageState';
import RepairItem from '../../components/maintenance/RepairItem';
import PublicPagination from '../../components/public/PublicPagination';
import '../../components/maintenance/maintenance.css';

const PAGE_LIMIT = 10;

const OwnerRepairs = () => {
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');

  const fetchRequests = useCallback(
    (options) => getOwnerMaintenance({ status, priority, page, limit: PAGE_LIMIT }, options),
    [status, priority, page]
  );
  const { data, meta, loading, error, reload } = useTenantResource(fetchRequests);

  const handleUpdate = async (id, payload) => {
    setBusyId(id);
    setActionError('');
    try {
      await updateMaintenanceStatus(id, payload);
      reload();
    } catch (err) {
      // 409: sai bước quy trình hoặc yêu cầu vừa bị hủy; tải lại để thấy trạng thái mới nhất
      setActionError(err.response?.data?.message || 'Không cập nhật được trạng thái.');
      reload();
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="mt-owner" aria-labelledby="owner-repairs-title">
      <h1 id="owner-repairs-title">Yêu cầu sửa chữa</h1>

      <div className="mt-toolbar">
        <div>
          <label htmlFor="repair-status">Trạng thái</label>
          <select
            id="repair-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            {MAINTENANCE_STATUS_OPTIONS.map(({ value, label }) => (
              <option key={value || 'all'} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="repair-priority">Mức ưu tiên</label>
          <select
            id="repair-priority"
            value={priority}
            onChange={(event) => {
              setPriority(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Tất cả</option>
            {PRIORITY_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {meta && <span role="status">{meta.total} yêu cầu</span>}
      </div>

      {actionError && (
        <p className="mt-form__error" role="alert">
          {actionError}
        </p>
      )}

      <PageState loading={loading} error={error} onRetry={reload}>
        {data && data.length === 0 && (
          <p className="tenant-empty" role="status">
            Không có yêu cầu sửa chữa nào.
          </p>
        )}

        {data && data.length > 0 && (
          <>
            <ul className="mt-list">
              {data.map((request) => (
                <RepairItem
                  key={request._id}
                  request={request}
                  busy={busyId === request._id}
                  onUpdate={handleUpdate}
                />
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

export default OwnerRepairs;