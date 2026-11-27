import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";

import {
  getTenantInvoiceById,
  getTenantProfile,
} from "../../api/tenantPortalApi";

import useTenantResource from "../../hooks/useTenantResource";
import {
  formatCurrency,
  formatDate,
} from "../../utils/format";

import { formatPeriod } from "../../utils/invoice";

import PageState from "../../components/tenant/PageState";
import InvoiceStatusBadge from "../../components/tenant/InvoiceStatusBadge";
import DownloadInvoicePdfButton from "../../components/tenant/DownloadInvoicePdfButton";

import "./tenant.css";

const money = (value) =>
  Number.isFinite(value)
    ? formatCurrency(value)
    : "—";

const number = (value) =>
  Number.isFinite(value)
    ? new Intl.NumberFormat("vi-VN").format(value)
    : "—";

const MeterRow = ({ label, unit, meter = {} }) => (
  <tr>
    <th scope="row">{label}</th>

    <td>{number(meter.oldReading)}</td>

    <td>{number(meter.newReading)}</td>

    <td>
      {Number.isFinite(meter.usage)
        ? `${number(meter.usage)} ${unit}`
        : "—"}
    </td>

    <td>
      {Number.isFinite(meter.unitPrice)
        ? `${money(meter.unitPrice)}/${unit}`
        : "—"}
    </td>

    <td>{money(meter.amount)}</td>
  </tr>
);

const TenantInvoiceDetail = () => {
  const { id } = useParams();

  const fetchInvoice = useCallback(
    (options) => getTenantInvoiceById(id, options),
    [id]
  );

  const {
    data: invoice,
    loading,
    error,
    notFound,
    reload,
  } = useTenantResource(fetchInvoice);

  const { data: profile } =
    useTenantResource(getTenantProfile);

  return (
    <section
      className="tenant-page"
      aria-labelledby="invoice-title"
    >
      <Link to="/tenant/invoices">
        ← Danh sách hóa đơn
      </Link>

      <PageState
        loading={loading}
        error={error}
        notFound={notFound}
        notFoundMessage="Không tìm thấy hóa đơn."
        onRetry={reload}
      >
        {invoice && (
          <>
            <h1 id="invoice-title">
              Hóa đơn {formatPeriod(
                invoice.month,
                invoice.year
              )}
            </h1>

            <p>
              <InvoiceStatusBadge
                status={invoice.status}
              />

              {invoice.paidAt && (
                <span>
                  {" · Thanh toán ngày "}
                  {formatDate(invoice.paidAt)}
                </span>
              )}
            </p>

            <p>
              {invoice.roomNumber
                ? `Phòng ${invoice.roomNumber} · `
                : ""}

              Phát hành {formatDate(invoice.issuedAt)}
            </p>

            <DownloadInvoicePdfButton
              invoice={invoice}
              tenantName={
                invoice.tenantName || profile?.fullName
              }
            />

            <div className="tenant-table-wrap">
              <table className="invoice-table">
                <caption>Chi tiết các khoản</caption>

                <thead>
                  <tr>
                    <th scope="col">Khoản</th>
                    <th scope="col">Chỉ số cũ</th>
                    <th scope="col">Chỉ số mới</th>
                    <th scope="col">Tiêu thụ</th>
                    <th scope="col">Đơn giá</th>
                    <th scope="col">Thành tiền</th>
                  </tr>
                </thead>

                <tbody>
                  <tr>
                    <th scope="row">Tiền phòng</th>
                    <td colSpan={4} />
                    <td>{money(invoice.roomRent)}</td>
                  </tr>

                  <MeterRow
                    label="Điện"
                    unit="kWh"
                    meter={invoice.electricity}
                  />

                  <MeterRow
                    label="Nước"
                    unit="m³"
                    meter={invoice.water}
                  />

                  <tr>
                    <th scope="row">Phí dịch vụ</th>
                    <td colSpan={4} />
                    <td>{money(invoice.serviceFee)}</td>
                  </tr>
                </tbody>

                <tfoot>
                  <tr>
                    <th scope="row" colSpan={5}>
                      Tổng cộng
                    </th>

                    <td>
                      {money(invoice.totalAmount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </>
        )}
      </PageState>
    </section>
  );
};

export default TenantInvoiceDetail;