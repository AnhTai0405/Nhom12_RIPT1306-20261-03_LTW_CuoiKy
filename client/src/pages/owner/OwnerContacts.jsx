import { useCallback, useEffect, useState } from 'react';
import { deleteContact, getOwnerContacts, updateContactStatus } from '../../api/contactApi';
import PublicPagination from '../../components/public/PublicPagination';
import './OwnerContacts.css';

const PAGE_LIMIT = 10;

const STATUS_OPTIONS = [
  { value: 'new', label: 'Mới' },
  { value: 'contacted', label: 'Đã liên hệ' },
  { value: 'closed', label: 'Đã đóng' },
];

const formatDateTime = (value) => (value ? new Date(value).toLocaleString('vi-VN') : '');

const OwnerContacts = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [{ contacts, meta, loading, error }, setState] = useState({
    contacts: [],
    meta: null,
    loading: true,
    error: '',
  });
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setState((prev) => ({ ...prev, loading: true, error: '' }));
      try {
        const body = await getOwnerContacts(
          { status: statusFilter, page, limit: PAGE_LIMIT },
          { signal: controller.signal }
        );
        setState({ contacts: body.data, meta: body.meta, loading: false, error: '' });
      } catch (err) {
        if (err.code === 'ERR_CANCELED') return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err.response?.data?.message || 'Không tải được danh sách liên hệ.',
        }));
      }
    };

    load();
    return () => controller.abort();
  }, [statusFilter, page, reloadKey]);

  const handleFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(1);
  };

  const handleStatusChange = async (contactId, nextStatus) => {
    setBusyId(contactId);
    setActionError('');
    try {
      const body = await updateContactStatus(contactId, nextStatus);
      // Cập nhật bất biến: tạo mảng mới, không sửa trực tiếp state
      setState((prev) => ({
        ...prev,
        contacts: prev.contacts.map((item) => (item._id === contactId ? body.data : item)),
      }));
      // Đang lọc theo trạng thái thì liên hệ vừa đổi không còn thuộc bộ lọc: tải lại
      if (statusFilter && statusFilter !== nextStatus) setReloadKey((key) => key + 1);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Không cập nhật được trạng thái.');
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (contactId) => {
    if (!window.confirm('Xóa liên hệ này? Hành động không thể hoàn tác.')) return;

    setBusyId(contactId);
    setActionError('');
    try {
      await deleteContact(contactId);
      // Xóa phần tử cuối của trang > 1 thì lùi về trang trước
      if (contacts.length === 1 && page > 1) setPage((current) => current - 1);
      else setReloadKey((key) => key + 1);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Không xóa được liên hệ.');
    } finally {
      setBusyId('');
    }
  };

  const handlePageChange = useCallback((nextPage) => setPage(nextPage), []);

  return (
    <section className="owner-contacts" aria-labelledby="owner-contacts-title">
      <h1 id="owner-contacts-title">Liên hệ từ khách</h1>

      <div className="owner-contacts__toolbar">
        <label htmlFor="contact-status-filter">Lọc theo trạng thái</label>
        <select id="contact-status-filter" value={statusFilter} onChange={handleFilterChange}>
          <option value="">Tất cả</option>
          {STATUS_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {meta && <span role="status">{meta.total} liên hệ</span>}
      </div>

      {actionError && (
        <p role="alert" className="owner-contacts__error">
          {actionError}
        </p>
      )}

      {loading && <p role="status">Đang tải liên hệ...</p>}

      {!loading && error && (
        <div role="alert" className="owner-contacts__error">
          <p>{error}</p>
          <button type="button" onClick={() => setReloadKey((key) => key + 1)}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && contacts.length === 0 && (
        <p>{statusFilter ? 'Không có liên hệ nào ở trạng thái này.' : 'Chưa có liên hệ nào.'}</p>
      )}

      {!loading && !error && contacts.length > 0 && (
        <>
          <ul className="owner-contacts__list">
            {contacts.map((contact) => {
              const busy = busyId === contact._id;
              return (
                <li key={contact._id} className="owner-contacts__item">
                  <div className="owner-contacts__head">
                    <strong>{contact.name}</strong>
                    <a href={`tel:${contact.phone}`}>{contact.phone}</a>
                  </div>
                  <p className="owner-contacts__room">
                    Phòng {contact.roomId?.roomNumber ?? '(đã xóa)'}
                    {contact.roomId?.buildingId?.name ? ` · ${contact.roomId.buildingId.name}` : ''}
                  </p>
                  <p className="owner-contacts__message">{contact.message}</p>
                  <p className="owner-contacts__time">{formatDateTime(contact.createdAt)}</p>

                  <div className="owner-contacts__actions">
                    <label htmlFor={`status-${contact._id}`}>Trạng thái</label>
                    <select
                      id={`status-${contact._id}`}
                      value={contact.status}
                      disabled={busy}
                      onChange={(event) => handleStatusChange(contact._id, event.target.value)}
                    >
                      {STATUS_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <button type="button" disabled={busy} onClick={() => handleDelete(contact._id)}>
                      Xóa
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <PublicPagination
            page={page}
            totalPages={meta?.totalPages}
            onChange={handlePageChange}
            label="Phân trang danh sách liên hệ"
          />
        </>
      )}
    </section>
  );
};

export default OwnerContacts;