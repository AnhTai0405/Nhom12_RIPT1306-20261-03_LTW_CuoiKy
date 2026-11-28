const buildPageList = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    pages.push("ellipsis-left");
  }

  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  if (end < totalPages - 1) {
    pages.push("ellipsis-right");
  }

  pages.push(totalPages);
  return pages;
};

export default function Pagination({
  page = 1,
  limit = 10,
  totalItems = 0,
  totalPages = 0,
  disabled = false,
  onPageChange,
  onLimitChange,
}) {
  if (totalItems === 0) return null;

  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotalPages);
  const fromItem = (safePage - 1) * limit + 1;
  const toItem = Math.min(safePage * limit, totalItems);
  const pageItems = buildPageList(safePage, safeTotalPages);

  return (
    <nav
      className="owner-pagination"
      aria-label="Phân trang danh sách"
    >
      <div className="owner-pagination-info">
        <span>
          Hiển thị <strong>{fromItem}</strong>–<strong>{toItem}</strong> trên tổng{" "}
          <strong>{totalItems}</strong> mục
        </span>

        {onLimitChange && (
          <label className="owner-pagination-limit">
            <span>Số dòng:</span>
            <select
              className="form-input form-input-compact"
              value={limit}
              disabled={disabled}
              onChange={(e) => onLimitChange(Number(e.target.value))}
            >
              <option value={8}>8 / trang</option>
              <option value={10}>10 / trang</option>
              <option value={20}>20 / trang</option>
              <option value={50}>50 / trang</option>
            </select>
          </label>
        )}
      </div>

      {safeTotalPages > 1 && (
        <div className="owner-pagination-controls">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={disabled || safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
          >
            &lsaquo; Trước
          </button>

          {pageItems.map((item) =>
            typeof item === "string" ? (
              <span key={item} className="owner-pagination-ellipsis">
                &hellip;
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={`btn btn-sm ${
                  item === safePage ? "btn-primary" : "btn-secondary"
                }`}
                aria-current={item === safePage ? "page" : undefined}
                disabled={disabled}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={disabled || safePage >= safeTotalPages}
            onClick={() => onPageChange(safePage + 1)}
          >
            Sau &rsaquo;
          </button>
        </div>
      )}
    </nav>
  );
}