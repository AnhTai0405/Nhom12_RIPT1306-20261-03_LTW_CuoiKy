import { formatDate } from './format';
import { INVOICE_STATUS_LABELS, formatPeriod } from './invoice';
import regularFontUrl from '../assets/fonts/NotoSans-Regular.ttf?url';
import boldFontUrl from '../assets/fonts/NotoSans-Bold.ttf?url';

const FONT_NAME = 'NotoSans';
const PAGE = { left: 15, right: 195, center: 105 };
const ROW_HEIGHT = 9;

const COLUMNS = [
  { key: 'label', title: 'Khoản', width: 48, align: 'left' },
  { key: 'oldReading', title: 'Chỉ số cũ', width: 24, align: 'right' },
  { key: 'newReading', title: 'Chỉ số mới', width: 24, align: 'right' },
  { key: 'usage', title: 'Tiêu thụ', width: 26, align: 'right' },
  { key: 'unitPrice', title: 'Đơn giá', width: 28, align: 'right' },
  { key: 'amount', title: 'Thành tiền', width: 30, align: 'right' },
];

// ---------- Định dạng: chỉ hiển thị giá trị đã lưu, không tính lại ----------
const numberFormatter = new Intl.NumberFormat('vi-VN');
const num = (value) => (Number.isFinite(value) ? numberFormatter.format(value) : '—');
const money = (value) => (Number.isFinite(value) ? `${numberFormatter.format(value)} đ` : '—');

// ---------- Nạp font (lưu cache để lần tải sau không fetch lại) ----------
let fontCache = null;

const bufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return window.btoa(binary);
};

const loadFont = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Không tải được phông chữ (${response.status})`);
  return bufferToBase64(await response.arrayBuffer());
};

const getFonts = async () => {
  if (!fontCache) {
    const [regular, bold] = await Promise.all([loadFont(regularFontUrl), loadFont(boldFontUrl)]);
    fontCache = { regular, bold };
  }
  return fontCache;
};

// ---------- Vẽ bảng ----------
const drawRow = (doc, y, cells, { bold = false, size = 10 } = {}) => {
  doc.setFont(FONT_NAME, bold ? 'bold' : 'normal');
  doc.setFontSize(size);
  let x = PAGE.left;
  COLUMNS.forEach(({ key, width, align }) => {
    const text = cells[key] ?? '';
    if (align === 'right') doc.text(text, x + width - 2, y, { align: 'right' });
    else doc.text(text, x + 2, y);
    x += width;
  });
  doc.setDrawColor(200, 205, 212);
  doc.line(PAGE.left, y + 3, PAGE.right, y + 3);
};

const meterRow = (label, unit, meter = {}) => ({
  label,
  oldReading: num(meter.oldReading),
  newReading: num(meter.newReading),
  usage: Number.isFinite(meter.usage) ? `${num(meter.usage)} ${unit}` : '—',
  unitPrice: Number.isFinite(meter.unitPrice) ? `${num(meter.unitPrice)} đ/${unit}` : '—',
  amount: money(meter.amount),
});

const safeName = (value) => String(value ?? '').replace(/[^a-zA-Z0-9-]/g, '');

// ---------- Tạo và tải PDF ----------
export const buildInvoicePdf = async (invoice, { tenantName } = {}) => {
  // jsPDF chỉ được tải khi người dùng bấm nút
  const [{ jsPDF }, fonts] = await Promise.all([import('jspdf'), getFonts()]);

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('NotoSans-Regular.ttf', fonts.regular);
  doc.addFont('NotoSans-Regular.ttf', FONT_NAME, 'normal');
  doc.addFileToVFS('NotoSans-Bold.ttf', fonts.bold);
  doc.addFont('NotoSans-Bold.ttf', FONT_NAME, 'bold');
  doc.setTextColor(31, 41, 55);

  const code = invoice.code || String(invoice.id ?? '').slice(-8).toUpperCase();
  const statusLabel = INVOICE_STATUS_LABELS[invoice.status] ?? invoice.status ?? '—';

  // Tiêu đề
  doc.setFont(FONT_NAME, 'bold');
  doc.setFontSize(18);
  doc.text('HÓA ĐƠN TIỀN PHÒNG', PAGE.center, 22, { align: 'center' });
  doc.setFontSize(12);
  doc.text(formatPeriod(invoice.month, invoice.year), PAGE.center, 30, { align: 'center' });

  // Thông tin chung
  doc.setFont(FONT_NAME, 'normal');
  doc.setFontSize(11);
  const info = [
    `Mã hóa đơn: ${code}`,
    `Phòng: ${invoice.roomNumber ?? '—'}`,
    `Người thuê: ${tenantName || '—'}`,
    `Ngày phát hành: ${invoice.issuedAt ? formatDate(invoice.issuedAt) : '—'}`,
    `Trạng thái: ${statusLabel}${invoice.paidAt ? ` (thanh toán ngày ${formatDate(invoice.paidAt)})` : ''}`,
  ];
  let y = 44;
  info.forEach((line) => {
    doc.text(line, PAGE.left, y);
    y += 7;
  });

  // Bảng các khoản
  y += 4;
  doc.setFillColor(235, 238, 242);
  doc.rect(PAGE.left, y - 6, PAGE.right - PAGE.left, ROW_HEIGHT, 'F');
  drawRow(doc, y, Object.fromEntries(COLUMNS.map(({ key, title }) => [key, title])), { bold: true });

  const rows = [
    { label: 'Tiền phòng', amount: money(invoice.roomRent) },
    meterRow('Điện', 'kWh', invoice.electricity),
    meterRow('Nước', 'm³', invoice.water),
    { label: 'Phí dịch vụ', amount: money(invoice.serviceFee) },
  ];
  rows.forEach((row) => {
    y += ROW_HEIGHT;
    drawRow(doc, y, row);
  });

  y += ROW_HEIGHT + 2;
  drawRow(doc, y, { label: 'Tổng cộng', amount: money(invoice.totalAmount) }, { bold: true, size: 12 });

  // Ghi chú cuối trang
  doc.setFont(FONT_NAME, 'normal');
  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
  const note =
    'Hóa đơn lập từ số liệu đã phát hành tại thời điểm chốt kỳ. Chỉ số và đơn giá không được tính lại theo giá hiện hành.';
  doc.text(doc.splitTextToSize(note, PAGE.right - PAGE.left), PAGE.left, y + 14);

  const month = String(invoice.month ?? '').padStart(2, '0');
  doc.save(`hoa-don-${safeName(month)}-${safeName(invoice.year)}-phong-${safeName(invoice.roomNumber) || 'x'}.pdf`);
};