
# Invoice & Payment Management

## 1. Overview

Module A4 quản lý hóa đơn và thanh toán
trong hệ thống Boarding House Management.

Module tích hợp dữ liệu hợp đồng từ A2
và chỉ số điện nước từ A3 để tự động
tính toán các khoản thu hàng tháng.

## 2. Technology Stack

- React
- Redux Toolkit
- Axios
- Node.js
- Express
- MongoDB Atlas
- Mongoose
- JWT Authentication
- Node.js Test Runner
- Browser Printing API

## 3. Implemented Features

- Danh sách hóa đơn.
- Chi tiết hóa đơn.
- Tìm kiếm và lọc hóa đơn.
- Lọc theo tháng, năm, dãy trọ và trạng thái.
- Tự động tính tiền thuê phòng.
- Tự động tính tiền điện.
- Tự động tính tiền nước.
- Nhập phụ phí.
- Xem trước tổng tiền hóa đơn.
- Kiểm tra điều kiện lập hóa đơn.
- Xác nhận thanh toán.
- Theo dõi thời điểm thanh toán.
- Phân loại hóa đơn quá hạn.
- Thống kê giá trị hóa đơn trong kỳ.
- Thống kê tỷ lệ thu tiền.
- In hóa đơn khổ A4.
- Xuất PDF thông qua trình duyệt.
- Kiểm thử tự động.

## 4. Architecture

Frontend:

    React
      -> Redux Toolkit
      -> Axios API Client
      -> Express REST API

Backend:

    Routes
      -> Authentication Middleware
      -> Authorization Middleware
      -> Controllers
      -> Mongoose Models
      -> MongoDB Atlas

## 5. Database Model

Model: Invoice

Fields:

- contractId: ObjectId, reference Contract.
- roomId: ObjectId, reference Room.
- tenantId: ObjectId, reference User.
- month: Number.
- year: Number.
- roomFee: Number.
- electricityFee: Number.
- waterFee: Number.
- otherFee: Number.
- totalAmount: Number.
- dueDate: Date.
- paidAt: Date or null.
- status: String.
- note: String.
- createdAt: Date.
- updatedAt: Date.

Unique compound index:

    { contractId: 1, month: 1, year: 1 }

## 6. API Endpoints

Base URL:

    /api/invoices

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | / | List invoices |
| GET | /options | Invoice creation options |
| GET | /:id | Invoice detail |
| POST | / | Create invoice |
| PUT | /:id | Confirm payment |

All endpoints require authentication
and owner authorization.

## 7. Invoice Listing

Supported query parameters:

- month
- year
- status
- roomId
- tenantId
- contractId

Supported status values:

- all
- unpaid
- paid
- overdue

Owner chỉ được truy cập hóa đơn
thuộc hợp đồng do mình quản lý.

## 8. Invoice Creation Options

GET /api/invoices/options

Query parameters:

- month
- year

Response includes:

- month
- year
- buildings
- contracts

Each contract includes:

- roomId
- tenantId
- hasReading
- hasInvoice
- invoiceId
- reading
- canCreate
- reason
- fees

## 9. Create Invoice

POST /api/invoices

Example request:

    {
      "contractId": "CONTRACT_ID",
      "month": 11,
      "year": 2026,
      "otherFee": 100000,
      "dueDate": "2026-12-05",
      "note": "Monthly invoice"
    }

Expected HTTP status: 201.

The backend calculates all fees.

Client-provided totalAmount,
roomFee, electricityFee, waterFee,
status and paidAt are not accepted.

## 10. Fee Calculation

Room fee:

    contract.monthlyRent

Electricity usage:

    electricityNew - electricityOld

Electricity fee:

    round(electricityUsage * electricityPrice)

Water usage:

    waterNew - waterOld

Water fee:

    round(waterUsage * waterPrice)

Total amount:

    roomFee
    + electricityFee
    + waterFee
    + otherFee

All invoice amounts must be
non-negative safe integers.

## 11. Calculation Example

| Item | Amount |
| --- | ---: |
| Room fee | 2,500,000 VND |
| Electricity: 150 x 3,500 | 525,000 VND |
| Water: 12 x 20,000 | 240,000 VND |
| Other fee | 100,000 VND |
| Total | 3,365,000 VND |

## 12. Business Rules

- Hợp đồng phải thuộc Owner hiện tại.
- Hợp đồng phải giao với kỳ lập hóa đơn.
- Hợp đồng phải có trạng thái active hoặc expired.
- Phòng phải thuộc dãy trọ đang hoạt động.
- Phải có chỉ số điện nước trong kỳ.
- Không được tạo trùng hóa đơn.
- Mỗi phòng chỉ có một hóa đơn trong một kỳ
  thông qua luồng tạo hóa đơn hiện tại.
- Phụ phí không được âm.
- Hạn thanh toán không được trước kỳ hóa đơn.
- Tổng tiền do backend tính toán.
- Ghi chú tối đa 1000 ký tự.

## 13. Invoice Lifecycle

Supported statuses:

- unpaid: Chưa thanh toán.
- overdue: Quá hạn.
- paid: Đã thanh toán.

Transitions:

    unpaid -> paid
    unpaid -> overdue
    overdue -> paid

Overdue status is calculated from dueDate
when invoice data is retrieved.

Payment confirmation is irreversible
through the current API.

## 14. Payment Confirmation

PUT /api/invoices/:id

Request:

    {
      "status": "paid"
    }

The backend automatically sets:

    status = paid
    paidAt = current server time

Expected HTTP status: 200.

Repeated payment confirmation
returns HTTP 409 Conflict.

Invoice amounts cannot be modified
through the payment endpoint.

## 15. Transaction Management

Invoice creation uses MongoDB transactions.

The transaction performs:

1. Contract ownership validation.
2. Room write lock.
3. Building ownership validation.
4. Duplicate invoice validation.
5. Meter reading retrieval.
6. Server-side fee calculation.
7. Invoice creation.

The room write-lock mechanism is intended
to synchronize invoice creation with
meter reading updates.

Concurrent invoice creation is covered
by automated tests.

Cross-module write races require
additional integration testing.

## 16. Payment Concurrency

Payment confirmation uses an atomic
findOneAndUpdate operation.

Only invoices with unpaid or overdue
status can transition to paid.

Concurrent confirmation requests
are expected to produce:

- One HTTP 200 response.
- One HTTP 409 response.

This behavior is covered by TC48.

## 17. Integration With Meter Reading

After an invoice is created,
the corresponding meter reading
period is protected from updates.

Meter reading updates for invoiced
periods return HTTP 409.

This protects existing invoice amounts
from subsequent meter reading changes.

Integration tests:

- TC32: Meter reading invoice lock.
- TC33: Bulk meter invoice lock.

## 18. Security

- JWT authentication.
- Role-based authorization.
- Owner data isolation.
- ObjectId validation.
- Input validation.
- Server-side fee calculation.
- Request field allowlisting.
- Duplicate invoice prevention.
- Atomic payment confirmation.
- HTML escaping in invoice printing.

## 19. HTTP Status Codes

| Status | Description |
| --- | --- |
| 200 | Success |
| 201 | Invoice created |
| 400 | Invalid input |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Business rule conflict |
| 500 | Internal server error |

## 20. Backend Files

    server/src/models/Invoice.js

    server/src/controllers/
      invoiceController.js
      invoiceCreateController.js
      invoicePaymentController.js

    server/src/routes/
      invoiceRoutes.js

    server/tests/
      invoice.test.js

## 21. Redux Toolkit

Store key:

    invoices

Async thunks:

- fetchInvoices
- fetchInvoiceOptions
- fetchInvoiceDetail
- createInvoice
- confirmInvoicePayment

Redux state manages:

- Invoice list.
- Invoice detail.
- Contract options.
- Building options.
- Loading states.
- Error states.
- Payment state.
- Creation state.
- Success messages.
- Request IDs.

## 22. Frontend

Route:

    /owner/invoices

Files:

    client/src/api/invoiceApi.js

    client/src/store/invoiceSlice.js

    client/src/pages/owner/Invoices.jsx

    client/src/components/invoices/
      CreateInvoiceModal.jsx
      InvoiceDetailModal.jsx

    client/src/styles/invoices.css

    client/src/utils/printInvoice.js

## 23. Invoice Statistics

The interface calculates:

- Total invoice value.
- Collected amount.
- Outstanding amount.
- Overdue amount.
- Paid invoice count.
- Outstanding invoice count.
- Overdue invoice count.
- Collection rate.

Collection rate:

    collectedAmount / totalAmount * 100

Statistics are calculated according
to the selected invoice period.

Overdue amount is included
in the outstanding amount.

## 24. Printing And PDF Export

The invoice detail interface supports
printing and browser PDF export.

The print template includes:

- Invoice code.
- Billing period.
- Building information.
- Room information.
- Tenant information.
- Itemized charges.
- Total amount.
- Payment status.
- Due date.
- Payment timestamp.
- Notes.
- Signature sections.

The browser print dialog supports
A4 printing and Save as PDF.

Dynamic text is HTML-escaped
before insertion into the print document.

No external PDF library is required.

## 25. Automated Testing

Test file:

    server/tests/invoice.test.js

Run command:

    npm --prefix server run test:invoice

Verified result:

- Business test cases: 53
- Parent test: 1
- Total tests: 54
- Passed: 54
- Failed: 0
- Skipped: 0

## 26. Test Coverage

| Test cases | Coverage |
| --- | --- |
| TC01-TC08 | Authentication and options |
| TC09-TC18 | Invoice creation and detail |
| TC19-TC28 | Validation and protected fields |
| TC29-TC33 | Owner isolation and meter integration |
| TC34-TC41 | Payment security and persistence |
| TC42-TC46 | Filters and overdue payments |
| TC47-TC48 | Concurrent operations |
| TC49-TC52 | Multiple-owner isolation |
| TC53 | Database consistency |

## 27. Test Database Isolation

The test environment uses:

- Temporary MongoDB database.
- Random database name.
- Independent JWT secret.
- Independent Express server.
- Generated test fixtures.
- Automatic database cleanup.

The tests do not require
the development server on port 5000.

## 28. Manual Acceptance Checklist

- Open invoice management page.
- Select month and year.
- Filter invoices.
- Search invoices.
- Create invoice from eligible contract.
- Verify estimated charges.
- Verify persisted invoice amounts.
- View invoice detail.
- Confirm payment on test invoice.
- Refresh page and verify payment status.
- Print invoice.
- Save invoice as PDF.
- Inspect the exported document.

## 29. Limitations

- Manual payment confirmation only.
- No online payment gateway.
- No partial payments.
- No refund or payment reversal.
- No rent proration by rental days.
- No historical utility price management.
- No invoice creation for terminated
  contracts through the current workflow.
- No automatic monthly invoice scheduler.
- Cross-module concurrent meter updates
  and invoice creation require further tests.
- Invoice rollback failure simulation
  is not included in the current test suite.
- Frontend and PDF export require
  manual browser acceptance testing.
- The print document is an internal
  management invoice, not a tax e-invoice.

## 30. Conclusion

Module A4 implements invoice management,
server-side fee calculation,
payment confirmation, Redux Toolkit,
invoice management interface
and browser-based PDF export.

The current backend automated test suite
achieves 54/54 passing tests.

The next step is full regression testing,
integration with the remaining modules,
deployment and final project acceptance.
