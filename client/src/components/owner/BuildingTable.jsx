const formatVnd = (amount) =>
  `${new Intl.NumberFormat("vi-VN").format(Number(amount || 0))} đ`;

export default function BuildingTable({
  buildings,
  onView,
  onEdit,
  onDelete,
}) {
  return (
    <div className="owner-table-wrapper">
      <table className="owner-table">
        <thead>
          <tr>
            <th>Tên dãy trọ</th>
            <th>Địa chỉ</th>
            <th>Giá điện</th>
            <th>Giá nước</th>
            <th>Số phòng</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {buildings.map((building) => (
            <tr key={building._id}>
              <td>
                <div className="owner-cell-title">{building.name}</div>
                {building.description && (
                  <div className="owner-cell-sub">{building.description}</div>
                )}
              </td>
              <td>{building.address}</td>
              <td>{formatVnd(building.electricityPrice)}/kWh</td>
              <td>{formatVnd(building.waterPrice)}/m³</td>
              <td>{building.roomCount ?? 0}</td>
              <td>
                <span
                  className={`status-badge ${
                    building.isActive
                      ? "status-badge-active"
                      : "status-badge-inactive"
                  }`}
                >
                  {building.isActive ? "Hoạt động" : "Tạm ngưng"}
                </span>
              </td>
              <td>
                <div className="owner-row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onView(building._id)}
                  >
                    Chi tiết
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onEdit(building)}
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => onDelete(building)}
                  >
                    Xóa
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}