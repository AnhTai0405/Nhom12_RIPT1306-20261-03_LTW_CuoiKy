import { useCallback, useEffect, useRef, useState } from "react";

export default function useFetch(
  fetcher,
  { requestKey = "default", initialData = null, enabled = true } = {}
) {
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const [reloadCount, setReloadCount] = useState(0);
  const effectiveKey = `${requestKey}::${reloadCount}`;

  const [state, setState] = useState(() => ({
    data: initialData,
    error: "",
    settledKey: null,
  }));

  useEffect(() => {
    if (!enabled) return undefined;

    const controller = new AbortController();

    const execute = async () => {
      try {
        const result = await fetcherRef.current(controller.signal);
        if (!controller.signal.aborted) {
          setState({
            data: result,
            error: "",
            settledKey: effectiveKey,
          });
        }
      } catch (err) {
        if (
          controller.signal.aborted ||
          err.code === "ERR_CANCELED" ||
          err.name === "CanceledError"
        ) {
          return;
        }
        setState((prev) => ({
          ...prev,
          error:
            err.response?.data?.message ||
            err.message ||
            "Không thể tải dữ liệu. Vui lòng thử lại.",
          settledKey: effectiveKey,
        }));
      }
    };

    execute();
    return () => controller.abort();
  }, [enabled, effectiveKey]);

  const refetch = useCallback(() => {
    setReloadCount((prev) => prev + 1);
  }, []);

  const setData = useCallback((updater) => {
    setState((prev) => ({
      ...prev,
      data: typeof updater === "function" ? updater(prev.data) : updater,
    }));
  }, []);

  const loading = enabled && state.settledKey !== effectiveKey;

  return {
    data: state.data,
    loading,
    error: state.error,
    refetch,
    setData,
  };
}