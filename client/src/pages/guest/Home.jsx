import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getPublicRooms } from '../../api/publicApi';
import useDebounce from '../../hooks/useDebounce';
import { EMPTY_FILTERS, hasActiveFilters, validateRoomFilters } from '../../utils/roomFilters';
import PublicRoomFilters from '../../components/public/PublicRoomFilters';
import RoomCard from '../../components/public/RoomCard';
import PublicPagination from '../../components/public/PublicPagination';
import './Home.css';

const PAGE_LIMIT = 9;

const Home = () => {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [{ rooms, meta, loading, error }, setState] = useState({
    rooms: [],
    meta: null,
    loading: true,
    error: '',
  });
  const roomsSectionRef = useRef(null);

  // Ô nhập đổi ngay (mượt), request chỉ gửi sau khi người dùng ngừng gõ 400ms
  const debouncedFilters = useDebounce(filters, 400);
  const filterErrors = useMemo(() => validateRoomFilters(filters), [filters]);
  const filtersActive = hasActiveFilters(filters);

  useEffect(() => {
    // Bộ lọc không hợp lệ thì không gọi API, lỗi đã hiện ở form
    if (Object.keys(validateRoomFilters(debouncedFilters)).length > 0) {
      setState((prev) => ({ ...prev, loading: false }));
      return undefined;
    }

    const controller = new AbortController();

    const loadRooms = async () => {
      setState((prev) => ({ ...prev, loading: true, error: '' }));
      try {
        const body = await getPublicRooms(
          { ...debouncedFilters, q: debouncedFilters.q.trim(), page, limit: PAGE_LIMIT },
          { signal: controller.signal }
        );
        setState({ rooms: body.data, meta: body.meta, loading: false, error: '' });
      } catch (err) {
        if (err.code === 'ERR_CANCELED') return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err.response?.data?.message || 'Không tải được danh sách phòng. Vui lòng thử lại.',
        }));
      }
    };

    loadRooms();
    return () => controller.abort();
  }, [debouncedFilters, page, reloadKey]);

  const handleFilterChange = useCallback((name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1); // đổi bộ lọc thì quay về trang đầu
  }, []);

  const handleReset = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }, []);

  const handlePageChange = useCallback((nextPage) => {
    setPage(nextPage);
    roomsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleRetry = () => setReloadKey((key) => key + 1);

  const hasFilterErrors = Object.keys(filterErrors).length > 0;

  return (
    <>
      <section className="home-hero">
        <h1>Tìm phòng trọ phù hợp với bạn</h1>
        <p>Xem các phòng còn trống, giá rõ ràng, liên hệ chủ trọ nhanh chóng.</p>
        <a href="#rooms" className="home-hero__cta">
          Xem phòng trống
        </a>
      </section>

      <section id="rooms" ref={roomsSectionRef} className="home-rooms">
        <h2>Phòng còn trống</h2>

        <PublicRoomFilters
          values={filters}
          errors={filterErrors}
          canReset={filtersActive}
          onChange={handleFilterChange}
          onReset={handleReset}
        />

        {loading && <p role="status">Đang tải danh sách phòng...</p>}

        {!loading && error && (
          <div role="alert" className="home-rooms__error">
            <p>{error}</p>
            <button type="button" onClick={handleRetry}>
              Thử lại
            </button>
          </div>
        )}

        {!loading && !error && !hasFilterErrors && rooms.length === 0 && (
          <p>{filtersActive ? 'Không có phòng nào phù hợp với bộ lọc.' : 'Hiện chưa có phòng trống nào.'}</p>
        )}

        {!loading && !error && !hasFilterErrors && rooms.length > 0 && (
          <>
            <p role="status">Tìm thấy {meta?.total ?? rooms.length} phòng</p>
            <div className="home-rooms__grid">
              {rooms.map((room) => (
                <RoomCard key={room._id} room={room} />
              ))}
            </div>
            <PublicPagination page={page} totalPages={meta?.totalPages} onChange={handlePageChange} />
          </>
        )}
      </section>
    </>
  );
};

export default Home;