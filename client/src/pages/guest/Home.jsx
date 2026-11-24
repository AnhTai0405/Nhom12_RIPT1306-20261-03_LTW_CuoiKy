import { useCallback, useEffect, useRef, useState } from 'react';
import { getPublicRooms } from '../../api/publicApi';
import RoomCard from '../../components/public/RoomCard';
import PublicPagination from '../../components/public/PublicPagination';
import './Home.css';

const PAGE_LIMIT = 9;

const Home = () => {
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [{ rooms, meta, loading, error }, setState] = useState({
    rooms: [],
    meta: null,
    loading: true,
    error: '',
  });
  const roomsSectionRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadRooms = async () => {
      setState((prev) => ({ ...prev, loading: true, error: '' }));
      try {
        const body = await getPublicRooms({ page, limit: PAGE_LIMIT }, { signal: controller.signal });
        setState({ rooms: body.data, meta: body.meta, loading: false, error: '' });
      } catch (err) {
        if (err.code === 'ERR_CANCELED') return; // request bị hủy có chủ đích, không phải lỗi
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err.response?.data?.message || 'Không tải được danh sách phòng. Vui lòng thử lại.',
        }));
      }
    };

    loadRooms();
    return () => controller.abort(); // cleanup khi đổi trang hoặc rời trang
  }, [page, reloadKey]);

  // useCallback giữ nguyên tham chiếu hàm, giúp PublicPagination (memo) không render lại vô ích
  const handlePageChange = useCallback((nextPage) => {
    setPage(nextPage);
    roomsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleRetry = () => setReloadKey((key) => key + 1);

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

        {loading && <p role="status">Đang tải danh sách phòng...</p>}

        {!loading && error && (
          <div role="alert" className="home-rooms__error">
            <p>{error}</p>
            <button type="button" onClick={handleRetry}>
              Thử lại
            </button>
          </div>
        )}

        {!loading && !error && rooms.length === 0 && <p>Hiện chưa có phòng trống nào.</p>}

        {!loading && !error && rooms.length > 0 && (
          <>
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