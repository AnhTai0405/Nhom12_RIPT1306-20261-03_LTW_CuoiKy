import { MAINTENANCE_STATUS_LABELS } from '../../utils/maintenance';

// Nhãn chữ đi kèm màu, không chỉ dựa vào màu
const MaintenanceStatusBadge = ({ status }) => (
  <span className={`mt-badge mt-badge--${status}`}>
    {MAINTENANCE_STATUS_LABELS[status] ?? status}
  </span>
);

export default MaintenanceStatusBadge;