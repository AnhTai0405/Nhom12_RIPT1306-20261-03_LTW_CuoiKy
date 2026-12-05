# Minh chứng đóng góp – Thành viên A

## 1. Thông tin thành viên

| Hạng mục | Thông tin |
|---|---|
| Họ và tên | Nguyễn Hữu Anh Tài |
| GitHub | AnhTai0405 |
| Nhóm | 13 |
| Vai trò | Trưởng nhóm – Thành viên A |
| Đề tài | Boarding House Management |
| Môn học | Lập trình Web |
| Trường | Học viện Công nghệ Bưu chính Viễn thông |
| Tỷ lệ phân công | 40% |
| Branch chính phụ trách | feature/a-core |
| Phiên bản mục tiêu | v1.0.0 |

## 2. Tổng quan trách nhiệm

Thành viên A chịu trách nhiệm phát triển các
nghiệp vụ quản lý cốt lõi của hệ thống,
đồng thời thực hiện vai trò trưởng nhóm.

Phạm vi công việc:

- Khởi tạo nền tảng Full-stack.
- Thiết kế kiến trúc hệ thống.
- Thiết kế dữ liệu và quy ước API.
- Authentication và Authorization.
- Tenant Management.
- Contract Management.
- Meter Reading.
- Invoice and Payment.
- Tích hợp Module A, B và C.
- Phát triển chức năng yêu cầu thuê phòng.
- Kiểm thử tự động và kiểm thử hồi quy.
- Triển khai Frontend và Backend.
- Chuẩn bị dữ liệu demo.
- Hoàn thiện tài liệu kỹ thuật.
- Quản lý quy trình phát hành.

## 3. Thống kê Git

Số liệu được ghi nhận tại commit 6e09091
trên branch release/v1.0.0 ngày 28/11/2026.

| Thành viên | GitHub | Commits | Merge commits |
|---|---|---:|---:|
| A | AnhTai0405 | 60 | 11 |
| B | Khanh07gv | 7 | 0 |
| C | kreyzii | 23 | 4 |
| Tổng | | 90 | 15 |

Thành viên A:

- Tổng commit: 60.
- Merge commits: 11.
- Commit không phải merge: 49.
- Tỷ lệ số commit: khoảng 66,7%.

Toàn bộ dự án:

- 90 commits.
- 213 tracked files.
- 186 files thay đổi so với main tại thời điểm thống kê.
- 34.661 dòng được thêm.
- 415 dòng được xóa.

Các số liệu thay đổi file và số dòng là của
toàn bộ dự án, không phải đóng góp riêng của A.

Số lượng commit không phản ánh đầy đủ độ khó,
chất lượng hoặc khối lượng công việc.

Tỷ lệ phân công mục tiêu của nhóm là 40-30-30.

## 4. Khởi tạo nền tảng dự án

### Công việc

- Khởi tạo cấu trúc Frontend và Backend.
- Thiết lập môi trường phát triển.
- Chuẩn bị kết nối cơ sở dữ liệu.
- Chuẩn bị nền tảng xác thực và các thành phần chung.
- Tổ chức Git branch phục vụ làm việc nhóm.

### Minh chứng

| Commit | Nội dung |
|---|---|
| 4ef9b55 | Initial commit |
| 9dd62c5 | Initialize full-stack foundation |
| 09309ed | Merge project foundation |
| cd34919 | Seed owner and tenant test accounts |
| 12b0473 | Integrate shared test account seeding |

## 5. Authentication and Authorization

### Công việc

- Xác thực người dùng bằng JWT.
- Băm mật khẩu bằng bcryptjs.
- Phân quyền Owner và Tenant.
- Đăng ký và đăng nhập.
- Quản lý trạng thái xác thực.
- Protected Routes.
- Giao diện đăng nhập và đăng ký responsive.
- Trang Forbidden và Not Found.
- Kiểm thử xác thực và phân quyền.

### File tiêu biểu

- server/src/controllers/authController.js
- server/src/routes/authRoutes.js
- server/src/middlewares/authMiddleware.js
- server/src/middlewares/roleMiddleware.js
- server/src/models/User.js
- client/src/store/authSlice.js
- client/src/api/authApi.js
- client/src/pages/guest/Login.jsx
- client/src/pages/guest/Register.jsx
- client/src/routes/ProtectedRoute.jsx
- server/tests/auth.test.js

### Commit minh chứng

| Commit | Nội dung |
|---|---|
| c88e926 | Organize authentication routes |
| 5a77ce0 | Registration state with Redux Toolkit |
| 38cf3b2 | Tenant registration and validation |
| a0486ef | Responsive login and registration |
| 5c253b5 | Responsive 403 and 404 pages |
| 89f9e30 | Authentication and authorization tests |
| f1923aa | Authentication documentation |
| 5f4ec88 | Integrate authentication module |

## 6. Tenant Management

### Công việc

- Xây dựng API quản lý người thuê.
- Kiểm tra quyền truy cập dữ liệu của Owner.
- Quản lý danh sách và chi tiết người thuê.
- Tìm kiếm người thuê.
- Hiển thị thông tin hợp đồng liên quan.
- Chuẩn bị dữ liệu kiểm thử.
- Kiểm thử cách ly dữ liệu giữa các Owner.

### File tiêu biểu

- server/src/controllers/tenantController.js
- server/src/routes/tenantRoutes.js
- server/src/seed/seedTenantTest.js
- client/src/api/tenantApi.js
- client/src/pages/owner/Tenants.jsx
- client/src/styles/tenants.css
- server/tests/tenant.test.js

### Commit minh chứng

| Commit | Nội dung |
|---|---|
| 0b89bcc | Owner-scoped tenant management APIs |
| 590a244 | Tenant and contract test fixtures |
| cb26740 | Tenant management interface |
| 9550dc8 | Tenant management and owner isolation tests |

## 7. Contract Management

### Công việc

- Xây dựng REST API quản lý hợp đồng.
- Tạo hợp đồng thuê phòng.
- Quản lý tiền thuê và tiền đặt cọc.
- Kiểm tra thời gian hợp đồng.
- Kiểm tra phòng còn trống.
- Kiểm tra tài khoản người thuê.
- Cập nhật trạng thái phòng.
- Sử dụng transaction trong nghiệp vụ hợp đồng.
- Gia hạn và chấm dứt hợp đồng.
- Xác nhận hết hạn hợp đồng.
- Xây dựng giao diện và modal hợp đồng.
- Kiểm thử vòng đời hợp đồng.
- Kiểm thử authorization, concurrency và rollback.

### File tiêu biểu

- server/src/models/Contract.js
- server/src/controllers/contractController.js
- server/src/routes/contractRoutes.js
- server/src/seed/seedContractTest.js
- client/src/api/contractApi.js
- client/src/pages/owner/Contracts.jsx
- client/src/components/contracts/CreateContractModal.jsx
- client/src/components/contracts/ContractDetailModal.jsx
- client/src/styles/contracts.css
- server/tests/contract.test.js

### Commit minh chứng

| Commit | Nội dung |
|---|---|
| 7b3167e | Owner-scoped contract APIs |
| 4709f94 | Contract creation with transactional room updates |
| 946bcfc | Contract test fixtures |
| dd3c044 | Renewal, termination and transactional room release |
| 1095dae | Available room selection and tenant email |
| d141928 | Contract management interface |
| fcc6856 | Contract creation modal and validation |
| f8df629 | Contract detail and renewal |
| 99e50d5 | Editing, termination and expiration confirmation |
| 4742477 | Responsive contract layout |
| e331a17 | Contract lifecycle and synchronization tests |
| 62fadc9 | Authorization and owner isolation tests |
| dd3b8c7 | Concurrency, rollback and consistency tests |
| 62894c7 | Contract documentation |

## 8. Meter Reading

### Công việc

- Quản lý chỉ số điện nước theo tháng.
- Xây dựng API giới hạn theo Owner.
- Nhập chỉ số hàng loạt.
- Kiểm tra tính liên tục của chỉ số.
- Kiểm soát chỉnh sửa dữ liệu liên quan hóa đơn.
- Sử dụng transaction khi ghi dữ liệu.
- Quản lý trạng thái với Redux Toolkit.
- Xây dựng giao diện responsive.
- Kiểm thử bảo mật và concurrency.

### File tiêu biểu

- server/src/models/MeterReading.js
- server/src/controllers/meterReadingController.js
- server/src/controllers/meterReadingWriteController.js
- server/src/controllers/meterReadingBulkController.js
- server/src/routes/meterReadingRoutes.js
- client/src/api/meterReadingApi.js
- client/src/pages/owner/MeterReadings.jsx
- client/src/store/readingSlice.js
- client/src/styles/meter-readings.css
- server/tests/meterReading.test.js

### Commit minh chứng

| Commit | Nội dung |
|---|---|
| 275bea0 | Owner-scoped meter reading APIs |
| 9532dfe | Transactional bulk meter reading upserts |
| 7b26dcc | Redux Toolkit state management |
| 62b3a78 | Meter reading management interface |
| 3319292 | Continuity, invoice locks and transactions |
| f2d0123 | Security, continuity and concurrency tests |
| 3dd3bcb | Meter reading architecture documentation |
| 12ec111 | Finalize meter reading documentation |

## 9. Invoice and Payment

### Công việc

- Xây dựng API danh sách và chi tiết hóa đơn.
- Kiểm tra quyền sở hữu hóa đơn.
- Tạo hóa đơn theo hợp đồng.
- Tự động tính tiền phòng, điện, nước và phí khác.
- Sử dụng transaction khi tạo hóa đơn.
- Xác nhận thanh toán bằng thao tác atomic.
- Bảo vệ nghiệp vụ thanh toán.
- Quản lý trạng thái bằng Redux Toolkit.
- Xây dựng giao diện quản lý hóa đơn.
- Xây dựng chức năng in hóa đơn A4.
- Kiểm thử tính toán, thanh toán và concurrency.

### File tiêu biểu

- server/src/models/Invoice.js
- server/src/controllers/invoiceController.js
- server/src/controllers/invoiceCreateController.js
- server/src/controllers/invoicePaymentController.js
- server/src/routes/invoiceRoutes.js
- client/src/api/invoiceApi.js
- client/src/pages/owner/Invoices.jsx
- client/src/store/invoiceSlice.js
- client/src/components/invoices/CreateInvoiceModal.jsx
- client/src/components/invoices/InvoiceDetailModal.jsx
- client/src/utils/printInvoice.js
- client/src/styles/invoices.css
- server/tests/invoice.test.js

### Commit minh chứng

| Commit | Nội dung |
|---|---|
| c4218a0 | Owner-scoped invoice APIs |
| bf6d553 | Transactional invoice generation |
| daa3cd9 | Atomic payment confirmation |
| ca7d969 | Invoice Redux state management |
| 1d02058 | Invoice management and payment interface |
| 46d920a | Printable A4 invoices |
| 814f9ba | Calculation, payment, security and concurrency tests |
| 2b45a83 | Invoice and payment documentation |

Chức năng xuất PDF dành cho Tenant được
thành viên C phát triển trong Module C.

## 10. Tích hợp hệ thống

Thành viên A thực hiện vai trò điều phối và
tích hợp các module của nhóm.

### Pull Requests tiêu biểu

| Pull Request | Merge commit | Nội dung |
|---|---|---|
| #2 | c228aca | Tenant and Contract |
| #3 | 75b223f | Meter Reading |
| #4 | cdbd4ba | Invoice and Payment |
| #5 | e81bf06 | Tích hợp Module A, B, C |
| #6 | 4cfd552 | Authenticated Rental Request |

### Merge commits tiêu biểu

| Commit | Nội dung |
|---|---|
| df59323 | Tích hợp Building, Room, Dashboard, Reports |
| c463089 | Tích hợp Guest, Tenant, Maintenance, Contact |
| 9720c4d | Hoàn thiện tích hợp cả ba module |
| e81bf06 | Merge Pull Request #5 |
| 4cfd552 | Merge Pull Request #6 |

Các công việc tích hợp không đồng nghĩa với
việc toàn bộ mã nguồn Module B và Module C
do thành viên A trực tiếp phát triển.

## 11. Authenticated Rental Request

### Công việc

- Bổ sung quy trình yêu cầu thuê có xác thực.
- Liên kết yêu cầu thuê với tài khoản Tenant.
- Hỗ trợ Tenant theo dõi yêu cầu thuê.
- Hỗ trợ Owner tiếp nhận yêu cầu.
- Tích hợp quy trình tạo hợp đồng.
- Bổ sung ràng buộc chống trùng yêu cầu đang mở.
- Kiểm tra lại các nghiệp vụ liên quan.

### Minh chứng

- Commit: 91e4df9.
- Pull Request: #6.
- Merge commit: 4cfd552.
- Branch: feature/rental-request.

### File tiêu biểu

- server/src/controllers/rentalRequestController.js
- server/src/models/Contact.js
- server/src/routes/contactRoutes.js
- client/src/components/public/RentalRequestForm.jsx
- client/src/pages/tenant/TenantRentalRequests.jsx
- client/src/pages/owner/OwnerContacts.jsx
- client/src/components/contracts/CreateContractModal.jsx

Một số file được phát triển ban đầu bởi
thành viên khác và được A mở rộng khi tích hợp.

## 12. Kiểm thử tự động

| Nhóm kiểm thử | PASS |
|---|---:|
| Authentication | 13 |
| Tenant | 16 |
| Contract | 46 |
| Meter Reading | 35 |
| Invoice and Payment | 54 |
| Tổng | 164 |

Kết quả kiểm thử hồi quy đã ghi nhận:

- 164 PASS.
- 0 FAIL.
- 0 SKIP.

Kết quả bao gồm các suite cha do
Node Test Runner thống kê.

Kết quả kiểm thử phản ánh lần chạy đã ghi nhận,
không phải kết quả của một lần chạy mới trên
branch release/v1.0.0.

### Minh chứng

- 89f9e30: Authentication testing.
- 9550dc8: Tenant testing.
- e331a17: Contract lifecycle testing.
- 62fadc9: Authorization testing.
- dd3b8c7: Concurrency and rollback testing.
- f2d0123: Meter reading testing.
- 814f9ba: Invoice and payment testing.

## 13. Triển khai hệ thống

### Frontend

https://nhom13-ltw-cuoi-ky.vercel.app/

### Backend

https://boarding-house-nhom13-api.onrender.com

### Health Check

https://boarding-house-nhom13-api.onrender.com/api/health

Thành viên A phụ trách triển khai và
kiểm tra hệ thống sau tích hợp.

Commit minh chứng cấu hình SPA:

847501e

Các thao tác trên Render và Vercel cần được
minh chứng bổ sung bằng ảnh hoặc lịch sử deployment.

## 14. Chuẩn bị dữ liệu demo

Thành viên A xây dựng seedDemo.js
để tạo dữ liệu trình diễn riêng biệt.

| Model | Số lượng |
|---|---:|
| User | 8 |
| Building | 3 |
| Room | 15 |
| Contract | 5 |
| MeterReading | 20 |
| Invoice | 20 |
| Maintenance | 6 |
| Contact | 5 |
| Tổng | 82 |

Script sử dụng transaction và kiểm tra
database trước khi tạo dữ liệu.

Kết quả thực thi đã ghi nhận:

SEED DEMO SUCCESS

Commit minh chứng:

6e09091

## 15. Tài liệu kỹ thuật

Các tài liệu do A thực hiện hoặc hoàn thiện:

- README.md.
- CHANGELOG.md.
- docs/API_CONTRACT.md.
- docs/AUTHENTICATION.md.
- docs/TENANT_CONTRACT.md.
- docs/METER_READING.md.
- docs/INVOICE_PAYMENT.md.
- docs/ARCHITECTURE.md.
- docs/TEST_REPORT.md.
- docs/contributions/A.md.

Các tài liệu Module B và Module C
được ghi nhận theo thành viên phụ trách.

## 16. Trách nhiệm trưởng nhóm

- Khởi tạo nền tảng chung.
- Phân chia phạm vi Module A, B và C.
- Tổ chức branch và quy trình tích hợp.
- Kiểm tra tính tương thích giữa các module.
- Xử lý lỗi tích hợp.
- Thực hiện regression testing.
- Triển khai hệ thống.
- Chuẩn bị dữ liệu trình diễn.
- Chuẩn hóa tài liệu.
- Điều phối báo cáo và slide.
- Chuẩn bị phát hành phiên bản cuối kỳ.

Việc hoàn thiện Release, báo cáo, slide
và nộp bài vẫn cần được xác nhận khi hoàn tất.

## 17. Đóng góp của các thành viên khác

### Thành viên B

GitHub: Khanh07gv.

Phạm vi:

- Building Management.
- Room Management.
- Owner Dashboard.
- Reports.
- Seed Module B.
- Tài liệu bàn giao Module B.

Commit tiêu biểu:

- d6073ae
- 51ffb83
- 63581d0
- 86c82a2
- ed57bd0
- 59492de
- c4bfb16

Tài liệu: ../B.md

### Thành viên C

GitHub: kreyzii.

Phạm vi:

- Guest Portal.
- Public Room APIs.
- Tenant Portal.
- Maintenance.
- Contact.
- Image upload.
- Tenant Invoice PDF.
- Light Mode và Dark Mode.
- Module C Smoke Test.

Commit tiêu biểu:

- dfbf194
- e158366
- 362d8a5
- cc38f0f
- b7cc61e
- 630030f
- 30a09cc
- e01facd
- 397e8a8

Tài liệu: C.md

## 18. Liên kết minh chứng

- Repository:
  https://github.com/AnhTai0405/Nhom12_RIPT1306-20261-03_LTW_CuoiKy

- Branch Module A:
  https://github.com/AnhTai0405/Nhom12_RIPT1306-20261-03_LTW_CuoiKy/tree/feature/a-core

- Branch Rental Request:
  https://github.com/AnhTai0405/Nhom12_RIPT1306-20261-03_LTW_CuoiKy/tree/feature/rental-request

- Pull Request #2:
  https://github.com/AnhTai0405/Nhom12_RIPT1306-20261-03_LTW_CuoiKy/pull/2

- Pull Request #3:
  https://github.com/AnhTai0405/Nhom12_RIPT1306-20261-03_LTW_CuoiKy/pull/3

- Pull Request #4:
  https://github.com/AnhTai0405/Nhom12_RIPT1306-20261-03_LTW_CuoiKy/pull/4

- Pull Request #5:
  https://github.com/AnhTai0405/Nhom12_RIPT1306-20261-03_LTW_CuoiKy/pull/5

- Pull Request #6:
  https://github.com/AnhTai0405/Nhom12_RIPT1306-20261-03_LTW_CuoiKy/pull/6

- [Authentication](../AUTHENTICATION.md)
- [Tenant and Contract](../TENANT_CONTRACT.md)
- [Meter Reading](../METER_READING.md)
- [Invoice and Payment](../INVOICE_PAYMENT.md)
- [Architecture](../ARCHITECTURE.md)
- [Test Report](../TEST_REPORT.md)

Repository riêng tư yêu cầu quyền truy cập.

## 19. Kết luận

Thành viên A phụ trách các nghiệp vụ quản lý
cốt lõi, xác thực, phân quyền, hợp đồng,
điện nước, hóa đơn và thanh toán.

Ngoài phạm vi Module A, thành viên A đảm nhận
trách nhiệm tích hợp, kiểm thử hồi quy,
triển khai, dữ liệu demo và tài liệu kỹ thuật.

Đóng góp được ghi nhận dựa trên lịch sử Git,
Pull Request, mã nguồn, kết quả kiểm thử
và sản phẩm thực tế.

Tỷ lệ phân công 40% là tỷ lệ nhiệm vụ mục tiêu,
không được suy ra trực tiếp từ số lượng commit.

---

Boarding House Management – Nhóm 12

Học viện Công nghệ Bưu chính Viễn thông (PTIT).
