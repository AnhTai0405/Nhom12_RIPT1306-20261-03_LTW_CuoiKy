
const money = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value ?? 0);

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
      })
    : "—";

const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
      })
    : "—";

const escapeHtml = (value) =>
  String(value ?? "—")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const statusLabels = {
  unpaid: "Chưa thanh toán",
  paid: "Đã thanh toán",
  overdue: "Quá hạn",
};

export default function printInvoice(invoice) {
  if (!invoice?._id) {
    throw new Error("Dữ liệu hóa đơn không hợp lệ");
  }

  const printWindow = window.open(
    "",
    "_blank",
    "width=900,height=1000"
  );

  if (!printWindow) {
    throw new Error(
      "Trình duyệt đang chặn cửa sổ in. Vui lòng cho phép popup."
    );
  }

  printWindow.opener = null;

  const safe = escapeHtml;

  const invoiceCode =
    invoice._id.slice(-10).toUpperCase();

  const building =
    invoice.roomId?.buildingId;

  const room = invoice.roomId;
  const tenant = invoice.tenantId;

  const status =
    statusLabels[invoice.status] ||
    "Không xác định";

  const statusClass =
    invoice.status === "paid"
      ? "paid"
      : invoice.status === "overdue"
        ? "overdue"
        : "unpaid";

  const rows = [
    ["Tiền thuê phòng", invoice.roomFee],
    ["Tiền điện", invoice.electricityFee],
    ["Tiền nước", invoice.waterFee],
    ["Phụ phí", invoice.otherFee],
  ];

  printWindow.document.open();

  printWindow.document.write(`
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hoa don ${safe(invoiceCode)}</title>

  <style>
    @page {
      size: A4;
      margin: 15mm;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 25px;
      background: #f1f5f9;
      font-family: Arial, sans-serif;
      color: #0f172a;
      font-size: 13px;
      line-height: 1.65;
    }

    .sheet {
      max-width: 794px;
      margin: auto;
      padding: 35px;
      background: white;
      border: 1px solid #e2e8f0;
    }

    .toolbar {
      max-width: 794px;
      margin: 0 auto 15px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }

    button {
      border: none;
      border-radius: 6px;
      padding: 11px 18px;
      cursor: pointer;
      font-weight: bold;
    }

    .print-button {
      background: #2563eb;
      color: white;
    }

    .close-button {
      background: #e2e8f0;
      color: #334155;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      border-bottom: 3px solid #2563eb;
      padding-bottom: 20px;
      margin-bottom: 24px;
    }

    .brand {
      color: #2563eb;
      font-size: 18px;
      font-weight: bold;
    }

    .muted {
      color: #64748b;
      font-size: 12px;
    }

    .invoice-title {
      text-align: center;
      margin: 25px 0;
    }

    h1 {
      color: #0f172a;
      font-size: 27px;
      letter-spacing: 1px;
      margin: 0 0 7px;
    }

    h3 {
      margin: 0 0 12px;
      font-size: 14px;
      color: #1e293b;
    }

    .status {
      display: inline-block;
      border: 1px solid currentColor;
      border-radius: 5px;
      padding: 5px 10px;
      font-size: 11px;
      font-weight: bold;
    }

    .paid {
      color: #15803d;
    }

    .unpaid {
      color: #b45309;
    }

    .overdue {
      color: #b91c1c;
    }

    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 25px;
    }

    .info {
      padding: 15px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      overflow-wrap: anywhere;
    }

    .info p {
      margin: 5px 0;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0 25px;
    }

    th {
      background: #eff6ff;
      color: #1e40af;
      text-align: left;
    }

    th, td {
      border: 1px solid #dbe3ee;
      padding: 12px;
    }

    .right {
      text-align: right;
    }

    .total td {
      font-size: 17px;
      font-weight: bold;
      color: #1d4ed8;
      background: #f8fafc;
    }

    .payment {
      border: 1px solid #dbe3ee;
      border-radius: 6px;
      padding: 15px;
      margin-bottom: 20px;
    }

    .payment p {
      margin: 5px 0;
    }

    .note {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      padding: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
    }

    .signatures {
      display: grid;
      grid-template-columns: 1fr 1fr;
      text-align: center;
      margin-top: 35px;
      gap: 20px;
      break-inside: avoid;
    }

    .signature-space {
      height: 65px;
    }

    .footer {
      text-align: center;
      font-size: 10px;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
      padding-top: 15px;
      margin-top: 25px;
    }

    @media print {
      body {
        padding: 0;
        background: white;
      }

      .sheet {
        max-width: none;
        padding: 0;
        border: none;
      }

      .toolbar {
        display: none;
      }

      .info, .payment, tr {
        break-inside: avoid;
      }

      th {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
    }
  </style>
</head>

<body>
  <div class="toolbar">
    <button id="close-btn" class="close-button">
      Đóng
    </button>

    <button id="print-btn" class="print-button">
      In / Lưu PDF
    </button>
  </div>

  <main class="sheet">
    <header class="header">
      <div>
        <div class="brand">
          BOARDING HOUSE MANAGEMENT
        </div>

        <strong>${safe(building?.name)}</strong>

        <div class="muted">
          ${safe(building?.address)}
        </div>
      </div>

      <span class="status ${statusClass}">
        ${safe(status)}
      </span>
    </header>

    <div class="invoice-title">
      <h1>HÓA ĐƠN THUÊ PHÒNG</h1>

      <div>
        Kỳ thanh toán tháng
        ${safe(invoice.month)}/${safe(invoice.year)}
      </div>

      <div class="muted">
        Mã hóa đơn: #${safe(invoiceCode)}
      </div>
    </div>

    <div class="info-grid">
      <section class="info">
        <h3>THÔNG TIN NGƯỜI THUÊ</h3>

        <p>
          Họ tên: <strong>${safe(tenant?.fullName)}</strong>
        </p>

        <p>Email: ${safe(tenant?.email)}</p>

        <p>SĐT: ${safe(tenant?.phone)}</p>
      </section>

      <section class="info">
        <h3>THÔNG TIN PHÒNG TRỌ</h3>

        <p>
          Phòng: <strong>${safe(room?.roomNumber)}</strong>
        </p>

        <p>Dãy trọ: ${safe(building?.name)}</p>

        <p>Địa chỉ: ${safe(building?.address)}</p>
      </section>
    </div>

    <h3>CHI TIẾT CÁC KHOẢN THU</h3>

    <table>
      <thead>
        <tr>
          <th>STT</th>
          <th>Nội dung</th>
          <th class="right">Thành tiền</th>
        </tr>
      </thead>

      <tbody>
        ${rows
          .map(
            ([label, amount], index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${safe(label)}</td>
                <td class="right">
                  ${safe(money(amount))}
                </td>
              </tr>
            `
          )
          .join("")}

        <tr class="total">
          <td colspan="2">
            TỔNG THANH TOÁN
          </td>

          <td class="right">
            ${safe(money(invoice.totalAmount))}
          </td>
        </tr>
      </tbody>
    </table>

    <section class="payment">
      <h3>THÔNG TIN THANH TOÁN</h3>

      <p>
        Ngày lập:
        <strong>${safe(formatDate(invoice.createdAt))}</strong>
      </p>

      <p>
        Hạn thanh toán:
        <strong>${safe(formatDate(invoice.dueDate))}</strong>
      </p>

      <p>
        Trạng thái:
        <strong class="${statusClass}">
          ${safe(status)}
        </strong>
      </p>

      <p>
        Thời điểm thanh toán:
        ${safe(formatDateTime(invoice.paidAt))}
      </p>
    </section>

    <h3>GHI CHÚ</h3>

    <div class="note">${safe(
      invoice.note || "Không có ghi chú"
    )}</div>

    <section class="signatures">
      <div>
        <strong>NGƯỜI THUÊ</strong>

        <div class="muted">
          (Ký và ghi rõ họ tên)
        </div>

        <div class="signature-space"></div>

        ${safe(tenant?.fullName)}
      </div>

      <div>
        <strong>CHỦ TRỌ</strong>

        <div class="muted">
          (Ký và ghi rõ họ tên)
        </div>

        <div class="signature-space"></div>
      </div>
    </section>

    <footer class="footer">
      Hóa đơn được tạo từ hệ thống Boarding House Management
      <br />
      Đồ án cuối kỳ Lập trình Web - Nhóm 12
    </footer>
  </main>
</body>
</html>
  `);

  printWindow.document.close();

  printWindow.document
    .getElementById("print-btn")
    .addEventListener("click", () => {
      printWindow.focus();
      printWindow.print();
    });

  printWindow.document
    .getElementById("close-btn")
    .addEventListener("click", () => {
      printWindow.close();
    });

  printWindow.focus();
}
