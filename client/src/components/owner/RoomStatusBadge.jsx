const STATUS_CONFIG = {
  available: {
    label: "Còn trống",
    className: "status-badge status-badge-available",
  },
  occupied: {
    label: "Đang thuê",
    className: "status-badge status-badge-occupied",
  },
  maintenance: {
    label: "Đang sửa chữa",
    className: "status-badge status-badge-maintenance",
  },
};

export default function RoomStatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || {
    label: status || "Không xác định",
    className: "status-badge status-badge-inactive",
  };

  return <span className={config.className}>{config.label}</span>;
}