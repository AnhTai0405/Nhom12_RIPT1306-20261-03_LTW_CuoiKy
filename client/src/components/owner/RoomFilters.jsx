export default function RoomFilters({
  buildings,
  filters,
  onFilterChange,
  onReset,
}) {
  const hasActiveFilters =
    Boolean(filters.buildingId) ||
    Boolean(filters.status) ||
    Boolean(filters.q.trim()) ||
    Boolean(filters.minPrice) ||
    Boolean(filters.maxPrice) ||
    filters.sort !== "newest";

  return (
    <div
      className="owner-filter-bar"
      role="search"
      aria-label="Lọc danh sách phòng"
    >
      <div className="form-field">
        <label htmlFor="filter-room-search">Tìm số phòng / mô tả</label>
        <input
          id="filter-room-search"
          type="text"
          className="form-input"
          placeholder="VD: P101, ban công..."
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

      <div className="form-field">
        <label htmlFor="filter-room-min-price">Giá từ (VND)</label>
        <input
          id="filter-room-min-price"
          type="number"
          min="0"
          step="100000"
          className="form-input"
          placeholder="0"
          value={filters.minPrice}
          onChange={(e) => onFilterChange("minPrice", e.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="filter-room-max-price">Giá đến (VND)</label>
        <input
          id="filter-room-max-price"
          type="number"
          min="0"
          step="100000"
          className="form-input"
          placeholder="VD: 5000000"
          value={filters.maxPrice}
          onChange={(e) => onFilterChange("maxPrice", e.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="filter-room-sort">Sắp xếp</label>
        <select
          id="filter-room-sort"
          className="form-input"
          value={filters.sort}
          onChange={(e) => onFilterChange("sort", e.target.value)}
        >
          <option value="newest">Mới nhất</option>
          <option value="room_asc">Số phòng A &rarr; Z</option>
          <option value="price_asc">Giá thuê tăng dần</option>
          <option value="price_desc">Giá thuê giảm dần</option>
          <option value="area_desc">Diện tích lớn nhất</option>
          <option value="area_asc">Diện tích nhỏ nhất</option>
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