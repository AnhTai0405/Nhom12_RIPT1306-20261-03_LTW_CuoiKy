import { memo } from 'react';
import './PublicPagination.css';

const PublicPagination = ({ page, totalPages, onChange }) => {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <nav className="public-pagination" aria-label="Phân trang danh sách phòng">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1}>
        Trang trước
      </button>
      <span aria-current="page">
        Trang {page} / {totalPages}
      </span>
      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= totalPages}>
        Trang sau
      </button>
    </nav>
  );
};

export default memo(PublicPagination);