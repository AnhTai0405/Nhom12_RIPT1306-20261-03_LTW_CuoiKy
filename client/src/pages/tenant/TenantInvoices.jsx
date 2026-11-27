
import { useCallback, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getTenantInvoices } from "../../api/tenantApi";
import { formatCurrency } from "../../utils/format";
import {
  INVOICE_STATUS_OPTIONS,
  formatPeriod,
} from "../../utils/invoice";
import PageState from "../../components/tenant/PageState";
import InvoiceStatusBadge from "../../components/tenant/InvoiceStatusBadge";
import PublicPagination from "../../components/public/PublicPagination";
import "./tenant.css";

const PAGE_LIMIT = 10;

const useInvoiceList = (fetchInvoices) => {
  const [result, setResult] = useState({
    data: null,
    meta: null,
    loading: true,
    error: null,
  });

  const [version, setVersion] = useState(0);

  const reload = useCallback(() => {
    setVersion((previous) => previous + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetchInvoices({
          signal: controller.signal,
        });

        if (!cancelled) {
          setResult({
            data: response.data || [],
            meta: response.meta ?? response.pagination,
            loading: false,
            error: null,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setResult({
            data: null,
            meta: null,
            loading: false,
            error:
              error.response?.data?.message ||
              "Không thể tải danh sách hóa đơn",
          });
        }
      }
    };

    load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [fetchInvoices, version]);

  return {
    ...result,
    reload,
  };
};

const TenantInvoices = () => {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const fetchInvoices = useCallback(
    (options) =>
      getTenantInvoices(
        {
          status,
          page,
          limit: PAGE_LIMIT,
        },
        options
      ),
    [status, page]
  );

  const {
    data,
    meta,
    loading,
    error,
    reload,
  } = useInvoiceList(fetchInvoices);

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
    setPage(1);
  };

  return (
    <section
      className="tenant-page"
      aria-labelledby="tenant-invoices-title"
    >
      <h1 id="tenant-invoices-title">
        Hóa đơn của tôi
      </h1>

      <div className="tenant-toolbar">
        <label htmlFor="invoice-status-filter">
          Lọc theo trạng thái
        </label>

        <select
          id="invoice-status-filter"
          value={status}
          onChange={handleStatusChange}
        >
          {INVOICE_STATUS_OPTIONS.map(
            ({ value, label }) => (
              <option
                key={value || "all"}
                value={value}
              >
                {label}
              </option>
            )
          )}
        </select>
      </div>

      <PageState
        loading={loading}
        error={error}
        onRetry={reload}
      >
        {data && data.length === 0 && (
          <p className="tenant-empty" role="status">
            {status
              ? "Không có hóa đơn nào ở trạng thái này."
              : "Bạn chưa có hóa đơn nào."}
          </p>
        )}

        {data && data.length > 0 && (
          <>
            <ul className="invoice-list">
              {data.map((invoice) => (
                <li
                  key={invoice.id}
                  className="invoice-list__item"
                >
                  <div>
                    <strong>
                      {formatPeriod(
                        invoice.month,
                        invoice.year
                      )}
                    </strong>

                    <p>
                      {invoice.roomNumber
                        ? `Phòng ${invoice.roomNumber}`
                        : ""}
                    </p>
                  </div>

                  <div className="invoice-list__amount">
                    <strong>
                      {formatCurrency(
                        invoice.totalAmount
                      )}
                    </strong>

                    <InvoiceStatusBadge
                      status={invoice.status}
                    />
                  </div>

                  <Link
                    to={`/tenant/invoices/${invoice.id}`}
                  >
                    Xem chi tiết
                  </Link>
                </li>
              ))}
            </ul>

            <PublicPagination
              page={page}
              totalPages={meta?.totalPages ?? 1}
              onChange={setPage}
              label="Phân trang danh sách hóa đơn"
            />
          </>
        )}
      </PageState>
    </section>
  );
};

export default TenantInvoices;
