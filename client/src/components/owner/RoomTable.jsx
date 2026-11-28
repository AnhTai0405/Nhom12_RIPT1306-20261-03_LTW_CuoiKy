import { Link } from "react-router-dom";
import RoomStatusBadge from "./RoomStatusBadge";

const formatVnd = (amount) =>
  `${new Intl.NumberFormat("vi-VN").format(Number(amount || 0))} đ`;

export default function RoomTable({ rooms, onEdit, onDelete }) {
  return (
    <div className="owner-table-wrapper">
      <table className="owner-table">
        <thead>
          <tr>
            <th>Số phòng</th>
            <th>Dãy trọ</th>
            <th>Tầng</th>
            <th>Diện tích</th>
            <th>Giá thuê</th>
            <th>Tối đa</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => (
            <tr key={room._id}>
              <td>
                <Link
                  to={`/owner/rooms/${room._id}`}
                  className="owner-table-link"
                >
                  {room.roomNumber}
                </Link>
                {room.description && (
                  <div className="owner-cell-sub">{room.description}</div>
                )}
              </td>
              <td>{room.buildingId?.name || "—"}</td>
              <td>Tầng {room.floor ?? 1}</td>
              <td>{room.area} m²</td>
              <td>{formatVnd(room.price)}/tháng</td>
              <td>{room.maxOccupants ?? 2} người</td>
              <td>
                <RoomStatusBadge status={room.status} />
              </td>
              <td>
                <div className="owner-row-actions">
                  <Link
                    to={`/owner/rooms/${room._id}`}
                    className="btn btn-secondary btn-sm"
                  >
                    Chi tiết
                  </Link>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onEdit(room)}
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={room.status === "occupied"}
                    title={
                      room.status === "occupied"
                        ? "Không thể xóa phòng đang thuê"
                        : "Xóa phòng"
                    }
                    onClick={() => onDelete(room)}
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