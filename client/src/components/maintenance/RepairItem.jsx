import { useState } from 'react';
import { NEXT_STATUS, PRIORITY_LABELS, formatDateTime } from '../../utils/maintenance';
import MaintenanceStatusBadge from './MaintenanceStatusBadge';
import RequestImages from './RequestImages';
import './maintenance.css';

const RepairItem = ({ request, busy, onUpdate }) => {
  const [note, setNote] = useState(request.note ?? '');
  const next = NEXT_STATUS[request.status];
  const roomLabel = request.roomId?.roomNumber ? `Phòng ${request.roomId.roomNumber}` : 'Phòng (đã xóa)';
  const buildingName = request.roomId?.buildingId?.name;
  const tenant = request.tenantId;

  const handleAdvance = () => onUpdate(request._id, { status: next.status, note: note.trim() });

  return (
    <li className="mt-item">
      <div className="mt-item__head">
        <strong>{request.title}</strong>
        <MaintenanceStatusBadge status={request.status} />
      </div>

      <p className="mt-item__meta">
        {roomLabel}
        {buildingName ? ` · ${buildingName}` : ''} · Ưu tiên: {PRIORITY_LABELS[request.priority] ?? request.priority}
      </p>
      {tenant && (
        <p className="mt-item__meta">
          Người thuê: {tenant.fullName}
          {tenant.phone && (
            <>
              {' · '}
              <a href={`tel:${tenant.phone}`}>{tenant.phone}</a>
            </>
          )}
        </p>
      )}
      <p className="mt-item__meta">Gửi lúc {formatDateTime(request.createdAt)}</p>

      <p className="mt-item__text">{request.description}</p>
      <RequestImages images={request.images} title={request.title} />

      {next ? (
        <div className="mt-item__actions">
          <label htmlFor={`note-${request._id}`}>Ghi chú xử lý (tùy chọn)</label>
          <textarea
            id={`note-${request._id}`}
            rows={2}
            maxLength={500}
            value={note}
            disabled={busy}
            onChange={(event) => setNote(event.target.value)}
          />
          <button type="button" disabled={busy} onClick={handleAdvance}>
            {busy ? 'Đang cập nhật...' : next.label}
          </button>
        </div>
      ) : (
        <>
          {request.note && <p className="mt-item__note">Ghi chú: {request.note}</p>}
          {request.completedAt && (
            <p className="mt-item__meta">Hoàn thành lúc {formatDateTime(request.completedAt)}</p>
          )}
        </>
      )}
    </li>
  );
};

export default RepairItem;