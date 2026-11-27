export const INVOICE_STATUS_LABELS = {
  unpaid: 'Chưa thanh toán',
  paid: 'Đã thanh toán',
  overdue: 'Quá hạn',
};

export const INVOICE_STATUS_OPTIONS = [
  { value: '', label: 'Tất cả' },
  { value: 'unpaid', label: INVOICE_STATUS_LABELS.unpaid },
  { value: 'overdue', label: INVOICE_STATUS_LABELS.overdue },
  { value: 'paid', label: INVOICE_STATUS_LABELS.paid },
];

export const formatPeriod = (month, year) =>
  month && year ? `Tháng ${String(month).padStart(2, '0')}/${year}` : 'Chưa rõ kỳ';

// Chuẩn hóa một dòng điện hoặc nước. Chỉnh tên field ở đây nếu A đặt khác.
const normalizeMeter = (meter = {}) => {
  const oldReading = meter.oldReading ?? meter.previous ?? meter.old;
  const newReading = meter.newReading ?? meter.current ?? meter.new;
  return {
    oldReading,
    newReading,
    unitPrice: meter.unitPrice ?? meter.price,
    amount: meter.amount ?? meter.total,
    usage:
      Number.isFinite(oldReading) && Number.isFinite(newReading) ? newReading - oldReading : undefined,
  };
};

export const normalizeInvoice = (invoice) => ({
  id: invoice._id,
  code: invoice.code ?? invoice.invoiceCode,
  tenantName: invoice.tenantName ?? invoice.tenantId?.fullName,
  month: invoice.month,
  year: invoice.year,
  status: invoice.status,
  roomNumber: invoice.roomNumber ?? invoice.roomId?.roomNumber,
  roomRent: invoice.roomRent ?? invoice.rentAmount ?? invoice.rent,
  electricity: normalizeMeter(invoice.electricity),
  water: normalizeMeter(invoice.water),
  serviceFee: invoice.serviceFee,
  totalAmount: invoice.totalAmount,
  issuedAt: invoice.issuedAt ?? invoice.createdAt,
  paidAt: invoice.paidAt,
});
// ===============================================