import { INVOICE_STATUS_LABELS } from '../../utils/invoice';

// Nhãn chữ luôn hiện kèm màu, để không phụ thuộc màu sắc
const InvoiceStatusBadge = ({ status }) => (
  <span className={`invoice-badge invoice-badge--${status}`}>
    {INVOICE_STATUS_LABELS[status] ?? status}
  </span>
);

export default InvoiceStatusBadge;