import { useCallback, useEffect, useState } from 'react';

// fetcher phải là hàm có tham chiếu ổn định (khai báo ở cấp module hoặc bọc useCallback)
const useTenantResource = (fetcher) => {
  const [state, setState] = useState({
    data: null,
    meta: null,
    loading: true,
    error: '',
    notFound: false,
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setState((prev) => ({ ...prev, loading: true, error: '', notFound: false }));
      try {
        const body = await fetcher({ signal: controller.signal });
        setState({
          data: body.data,
          meta: body.meta ?? null,
          loading: false,
          error: '',
          notFound: false,
        });
      } catch (err) {
        if (err.code === 'ERR_CANCELED') return;
        const notFound = err.response?.status === 404;
        setState({
          data: null,
          meta: null,
          loading: false,
          notFound,
          error: notFound ? '' : err.response?.data?.message || 'Không tải được dữ liệu.',
        });
      }
    };

    load();
    return () => controller.abort(); // cleanup: hủy request khi rời trang hoặc tải lại
  }, [fetcher, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  const setData = useCallback((data) => setState((prev) => ({ ...prev, data })), []);

  return { ...state, reload, setData };
};

export default useTenantResource;