export default function RoomFilters({
  buildings,
  filters,
  onFilterChange,
  onReset,
}) {
  const hasActiveFilters =
    Boolean(filters.buildingId) ||
    Boolean(filters.status) ||
    Boolean(filters.q.trim());

  return (
    <div className="owner-filter-bar" role="search" aria-label="Lọc danh sách phòng">
      <div className="form-field">
        <label htmlFor="filter-room-search">Tìm theo số phòng</label>
        <input
          id="filter-room-search"
          type="text"
          className="form-input"
          placeholder="VD: P101, 202..."
          value={filters.q}
          onChange={(e) => onFilterChange("q", e.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="filter-room-building">Dãy trọ</label>
        <select
          id="filter-room-building"
          className="form-input"
          value={filters.buildingId}
          onChange={(e) => onFilterChange("buildingId", e.target.value)}
        >
          <option value="">Tất cả dãy trọ</option>
          {buildings.map((building) => (
            <option key={building._id} value={building._id}>
              {building.name}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="filter-room-status">Trạng thái</label>
        <select
          id="filter-room-status"
          className="form-input"
          value={filters.status}
          onChange={(e) => onFilterChange("status", e.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="available">Còn trống</option>
          <option value="occupied">Đang thuê</option>
          <option value="maintenance">Đang sửa chữa</option>
        </select>
      </div>

      {hasActiveFilters && (
        <div className="owner-filter-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onReset}
          >
            Xóa bộ lọc
          </button>
        </div>
      )}
    </div>
  );
}