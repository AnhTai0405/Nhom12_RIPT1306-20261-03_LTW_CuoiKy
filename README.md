# Boarding House Management – Nhóm 12

![React](https://img.shields.io/badge/React-19-61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-24-339933)
![Express](https://img.shields.io/badge/Express-5-000000)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248)
![Tests](https://img.shields.io/badge/Tests-164%20Passed-success)
![Version](https://img.shields.io/badge/Target-v1.0.0-blue)

Hệ thống quản lý nhà trọ trực tuyến.

Đồ án cuối kỳ môn Lập trình Web – Học viện Công nghệ Bưu chính Viễn thông (PTIT).

## 1. Giới thiệu

Boarding House Management là ứng dụng web hỗ trợ số hóa quy trình quản lý nhà trọ, từ tìm kiếm phòng, đăng ký thuê, quản lý hợp đồng đến theo dõi điện nước, hóa đơn, doanh thu và yêu cầu sửa chữa.

Hệ thống phục vụ ba nhóm đối tượng:

- Guest: Khách truy cập.
- Owner: Chủ trọ.
- Tenant: Người thuê trọ.

### Website triển khai

| Thành phần | Địa chỉ |
|---|---|
| Frontend | https://nhom13-ltw-cuoi-ky.vercel.app/ |
| Backend | https://boarding-house-nhom13-api.onrender.com |
| API Base URL | https://boarding-house-nhom13-api.onrender.com/api |
| Health Check | https://boarding-house-nhom13-api.onrender.com/api/health |
| Repository | https://github.com/AnhTai0405/Nhom12_RIPT1306-20261-03_LTW_CuoiKy |

Backend sử dụng Render Free nên có thể cần thời gian khởi động khi không có truy cập trong một khoảng thời gian.

Repository riêng tư yêu cầu tài khoản GitHub được cấp quyền truy cập.

## 2. Mục tiêu đề tài

- Số hóa hoạt động quản lý nhà trọ.
- Giảm thao tác quản lý thủ công.
- Tập trung dữ liệu phòng, người thuê và hợp đồng.
- Tự động tính chi phí điện nước và hóa đơn.
- Hỗ trợ theo dõi doanh thu và công nợ.
- Kết nối người thuê với chủ trọ.
- Bảo vệ dữ liệu thông qua xác thực và phân quyền.

## 3. Chức năng hệ thống

### 3.1. Guest

- Xem danh sách phòng trống.
- Tìm kiếm theo mã phòng hoặc mô tả.
- Lọc theo giá thuê và diện tích.
- Phân trang danh sách phòng.
- Xem chi tiết và hình ảnh phòng.
- Gửi thông tin liên hệ.
- Đăng ký tài khoản.
- Đăng nhập hệ thống.

### 3.2. Owner

- Dashboard tổng quan.
- Quản lý dãy trọ.
- Quản lý phòng trọ.
- Quản lý người thuê.
- Tiếp nhận yêu cầu thuê phòng.
- Quản lý hợp đồng.
- Gia hạn và chấm dứt hợp đồng.
- Tạo hợp đồng từ yêu cầu thuê.
- Quản lý chỉ số điện nước.
- Nhập chỉ số điện nước hàng loạt.
- Tạo và tính toán hóa đơn.
- Xác nhận thanh toán.
- In hóa đơn.
- Quản lý yêu cầu sửa chữa.
- Quản lý liên hệ.
- Thống kê doanh thu và công nợ.
- Thống kê tỷ lệ lấp đầy.
- Biểu đồ doanh thu 12 tháng.
- Lọc báo cáo theo năm và dãy trọ.

### 3.3. Tenant

- Dashboard cá nhân.
- Tìm kiếm phòng trọ.
- Gửi yêu cầu thuê phòng có xác thực.
- Theo dõi trạng thái yêu cầu thuê.
- Xem phòng đang thuê.
- Xem hợp đồng.
- Xem danh sách và chi tiết hóa đơn.
- Theo dõi trạng thái thanh toán.
- Tải hóa đơn PDF hỗ trợ tiếng Việt.
- Gửi yêu cầu sửa chữa kèm hình ảnh.
- Theo dõi trạng thái xử lý.
- Hủy yêu cầu sửa chữa đang chờ xử lý.
- Xem và cập nhật thông tin cá nhân.

### 3.4. Chức năng chung

- Xác thực JWT.
- Phân quyền theo vai trò.
- Kiểm tra quyền sở hữu dữ liệu.
- Kiểm tra dữ liệu đầu vào.
- Light Mode và Dark Mode.
- Responsive Design.
- Loading, error và empty state.
- Upload hình ảnh lên Cloudinary.

## 4. Công nghệ sử dụng

### Frontend

| Công nghệ | Mục đích |
|---|---|
| React 19 | Xây dựng giao diện |
| Vite 8 | Development server và build |
| React Router 7 | Điều hướng |
| Redux Toolkit | Quản lý trạng thái |
| Axios | Giao tiếp REST API |
| jsPDF | Xuất hóa đơn PDF |
| CSS | Giao diện và responsive |
| Oxlint | Kiểm tra mã nguồn |

### Backend

| Công nghệ | Mục đích |
|---|---|
| Node.js | Môi trường thực thi JavaScript |
| Express.js 5 | REST API |
| MongoDB Atlas | Cơ sở dữ liệu |
| Mongoose 9 | Schema và truy vấn |
| JWT | Xác thực |
| bcryptjs | Băm mật khẩu |
| Cloudinary | Lưu trữ hình ảnh |
| Multer | Xử lý upload |
| Helmet | Bảo mật HTTP headers |
| Express Validator | Kiểm tra dữ liệu đầu vào |
| Express Rate Limit | Giới hạn tần suất request |
| Node Test Runner | Kiểm thử tự động |

### Triển khai và cộng tác

| Công nghệ | Mục đích |
|---|---|
| Git | Quản lý phiên bản |
| GitHub | Cộng tác và quản lý mã nguồn |
| Vercel | Triển khai Frontend |
| Render | Triển khai Backend |

## 5. Kiến trúc hệ thống

Hệ thống sử dụng kiến trúc Client–Server kết hợp REST API.

```mermaid
flowchart TD
    U[Guest / Owner / Tenant]
    F[React Frontend]
    R[Express REST API]
    M[Middleware]
    C[Controller]
    S[Service]
    D[Mongoose Model]
    DB[(MongoDB Atlas)]
    CL[Cloudinary]

    U --> F
    F -->|Axios / HTTP| R
    R --> M
    M --> C
    C --> S
    S --> D
    D --> DB
    S --> CL
```

Frontend chịu trách nhiệm hiển thị giao diện và xử lý tương tác người dùng.

Backend chịu trách nhiệm xác thực, phân quyền, xử lý nghiệp vụ và truy cập cơ sở dữ liệu.

Cloudinary hỗ trợ lưu trữ hình ảnh cho các chức năng upload tương ứng.

## 6. Thiết kế cơ sở dữ liệu

Hệ thống sử dụng tám collection nghiệp vụ chính.

| Collection | Chức năng |
|---|---|
| User | Tài khoản người dùng |
| Building | Dãy trọ |
| Room | Phòng trọ |
| Contract | Hợp đồng thuê |
| MeterReading | Chỉ số điện nước |
| Invoice | Hóa đơn |
| Maintenance | Yêu cầu sửa chữa |
| Contact | Liên hệ và yêu cầu thuê |

### Sơ đồ quan hệ dữ liệu tổng quan

```mermaid
erDiagram
    USER ||--o{ BUILDING : owns
    USER ||--o{ CONTRACT : participates
    BUILDING ||--o{ ROOM : contains
    ROOM ||--o{ CONTRACT : has
    ROOM ||--o{ METER_READING : records
    CONTRACT ||--o{ INVOICE : generates
    ROOM ||--o{ MAINTENANCE : receives
    USER ||--o{ MAINTENANCE : submits
    ROOM ||--o{ CONTACT : receives
    USER o|--o{ CONTACT : submits
```

Đây là sơ đồ quan hệ nghiệp vụ tổng quan. Các trường dữ liệu và ràng buộc chi tiết được định nghĩa trong các Mongoose Model tại `server/src/models`.

## 7. Cấu trúc thư mục

```text
Nhom12_RIPT1306-20261-03_LTW_CuoiKy/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── store/
│   │   ├── styles/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seed/
│   │   ├── services/
│   │   └── utils/
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── docs/
├── .gitignore
└── README.md
```

## 8. Yêu cầu môi trường

- Node.js 24 được sử dụng trong môi trường phát triển.
- npm.
- Git.
- MongoDB Atlas.
- Tài khoản Cloudinary cho chức năng upload ảnh.
- PowerShell cho một số script kiểm thử.

Phiên bản môi trường phát triển đã ghi nhận:

- Node.js: v24.19.0.
- npm: 11.17.0.

## 9. Hướng dẫn cài đặt

### 9.1. Clone repository

```bash
git clone https://github.com/AnhTai0405/Nhom12_RIPT1306-20261-03_LTW_CuoiKy.git
cd Nhom12_RIPT1306-20261-03_LTW_CuoiKy
```

### 9.2. Cài đặt dependencies

```bash
npm --prefix server ci
npm --prefix client ci
```

### 9.3. Cấu hình Backend

Tạo file môi trường nếu chưa tồn tại:

```powershell
if (!(Test-Path server/.env)) {
    Copy-Item server/.env.example server/.env
}
```

Các biến môi trường:

| Biến | Mục đích |
|---|---|
| PORT | Cổng Backend |
| CLIENT_URL | Địa chỉ Frontend được phép kết nối |
| MONGODB_URI | Chuỗi kết nối MongoDB |
| NODE_ENV | Môi trường thực thi |
| JWT_SECRET | Khóa ký JWT |
| JWT_EXPIRES_IN | Thời hạn token |
| CLOUDINARY_CLOUD_NAME | Tên Cloudinary cloud |
| CLOUDINARY_API_KEY | Cloudinary API Key |
| CLOUDINARY_API_SECRET | Cloudinary API Secret |

Tạo khóa JWT ngẫu nhiên:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Điền các giá trị hợp lệ vào `server/.env`.

Không sử dụng khóa mẫu hoặc chia sẻ thông tin xác thực thật.

### 9.4. Cấu hình Frontend

```powershell
if (!(Test-Path client/.env)) {
    Copy-Item client/.env.example client/.env
}
```

Cấu hình khi chạy local:

```env
VITE_API_URL=http://localhost:5000/api
```

### 9.5. Khởi động Backend

Mở Terminal thứ nhất:

```bash
npm --prefix server run dev
```

### 9.6. Khởi động Frontend

Mở Terminal thứ hai:

```bash
npm --prefix client run dev
```

Truy cập:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health Check: http://localhost:5000/api/health

## 10. Dữ liệu demo

Script tạo dữ liệu:

```text
server/src/seed/seedDemo.js
```

Dữ liệu demo gồm:

| Collection | Số lượng |
|---|---:|
| User | 8 |
| Building | 3 |
| Room | 15 |
| Contract | 5 |
| MeterReading | 20 |
| Invoice | 20 |
| Maintenance | 6 |
| Contact | 5 |
| Tổng cộng | 82 |

### Tạo dữ liệu demo

Script chỉ được sử dụng trong môi trường development với database riêng có tên `boarding_house_demo`.

Yêu cầu:

- NODE_ENV=development.
- MongoDB URI trỏ tới boarding_house_demo.
- Database chưa chứa dữ liệu nghiệp vụ.
- Hai mật khẩu demo khác nhau và dài ít nhất 12 ký tự.

Dừng Backend local trước khi thay đổi database.

Chạy tại thư mục gốc bằng PowerShell:

```powershell
$owner = Read-Host "Demo Owner password" -AsSecureString
$tenant = Read-Host "Demo Tenant password" -AsSecureString

$env:DEMO_OWNER_PASSWORD = [System.Net.NetworkCredential]::new("", $owner).Password
$env:DEMO_TENANT_PASSWORD = [System.Net.NetworkCredential]::new("", $tenant).Password

Push-Location server

try {
    node src/seed/seedDemo.js
} finally {
    Pop-Location
    Remove-Item Env:DEMO_OWNER_PASSWORD
    Remove-Item Env:DEMO_TENANT_PASSWORD
    Remove-Variable owner, tenant
}
```

Script sử dụng transaction và kiểm tra database trước khi tạo dữ liệu.

Không chạy seed trên database production.

### Tài khoản demo

| Email | Vai trò |
|---|---|
| demo.owner1@example.com | Owner |
| demo.owner2@example.com | Owner |
| demo.tenant1@example.com | Tenant |
| demo.tenant2@example.com | Tenant |
| demo.tenant3@example.com | Tenant |
| demo.tenant4@example.com | Tenant |
| demo.tenant5@example.com | Tenant |
| demo.tenant6@example.com | Tenant chưa có hợp đồng |

Mật khẩu được thiết lập khi chạy seed và không lưu trong mã nguồn.

Các tài khoản trên thuộc database demo, không mặc định tồn tại trên website production.

### Tài khoản demo trực tuyến

Website: https://nhom13-ltw-cuoi-ky.vercel.app/

| Vai trò | Email |
|---|---|
| Chủ trọ (Owner) | owner.nhom12@example.com |
| Người thuê (Tenant) | 	tenant.nhom12@example.com |

Mật khẩu demo được cung cấp riêng cho giảng viên
trong tài liệu nộp bài.

Các tài khoản này có thể đăng nhập trực tiếp trên
website mà không cần chạy script seed.

## 11. Luồng nghiệp vụ tiêu biểu

### 11.1. Đăng ký thuê phòng

```mermaid
flowchart TD
    A[Tenant tìm phòng] --> B[Xem chi tiết phòng]
    B --> C[Gửi yêu cầu thuê]
    C --> D[Owner tiếp nhận]
    D --> E[Tạo hợp đồng]
    E --> F[Tenant xem phòng và hợp đồng]
```

### 11.2. Quản lý hóa đơn

```mermaid
flowchart TD
    A[Hợp đồng thuê] --> B[Nhập chỉ số điện nước]
    B --> C[Tạo hóa đơn]
    C --> D[Tính các khoản phí]
    D --> E[Tenant xem hóa đơn]
    E --> F[Owner xác nhận thanh toán]
    F --> G[Cập nhật thống kê]
```

### 11.3. Quản lý sửa chữa

```mermaid
flowchart TD
    A[Tenant gửi yêu cầu] --> B[Owner tiếp nhận]
    B --> C[Xử lý yêu cầu]
    C --> D[Cập nhật trạng thái]
    D --> E[Tenant theo dõi kết quả]
```

## 12. Kiểm thử hệ thống

### Backend regression test

Kết quả kiểm thử đã ghi nhận sau khi tích hợp chức năng yêu cầu thuê phòng:

| Chỉ số | Kết quả |
|---|---:|
| Test passed | 164 |
| Test failed | 0 |
| Test skipped | 0 |

Các nhóm kiểm thử:

- Authentication.
- Tenant Management.
- Contract Management.
- Meter Reading.
- Invoice và Payment.

Kết quả tổng hợp bao gồm các suite cha do Node Test Runner thống kê.

### Chạy kiểm thử

Chỉ sử dụng database test riêng biệt.

Kiểm tra cấu hình database trước khi chạy vì bộ test có thể tạo, cập nhật hoặc xóa dữ liệu kiểm thử.

```bash
npm --prefix server test
```

Chạy theo module:

```bash
npm --prefix server run test:auth
npm --prefix server run test:tenant
npm --prefix server run test:contract
npm --prefix server run test:meter
npm --prefix server run test:invoice
```

### Module C Smoke Test

Kết quả smoke test đã ghi nhận:

- 56 PASS.
- 0 FAIL.
- 1 SKIP.

Chi tiết:

[Module C Test Report](docs/contributions/C-test-run-20261128-0119.md)

### Frontend

```bash
npm --prefix client run lint
npm --prefix client run build
```

Kết quả đã ghi nhận:

- Build thành công.
- Lint: 0 errors.
- Lint: 6 warnings.
- Build còn cảnh báo kích thước JavaScript chunk.

Các cảnh báo còn lại được ghi nhận để cải thiện trong tương lai.

## 13. Bảo mật hệ thống

- Xác thực bằng JWT.
- Băm mật khẩu bằng bcryptjs.
- Middleware kiểm tra quyền truy cập.
- Phân quyền Owner và Tenant.
- Kiểm tra quyền sở hữu tài nguyên.
- Kiểm tra dữ liệu đầu vào.
- Helmet HTTP security headers.
- Rate limiting.
- CORS configuration.
- Quản lý thông tin xác thực bằng biến môi trường.
- Tách database demo, test và production.

Không commit:

- File .env.
- MongoDB credentials.
- JWT Secret.
- Cloudinary API Secret.
- node_modules.
- File build không cần thiết.

Các cơ chế trên không thay thế việc kiểm tra bảo mật trước khi triển khai production.

## 14. Triển khai hệ thống

### Backend – Render

| Cấu hình | Giá trị |
|---|---|
| Root Directory | server |
| Build Command | npm ci |
| Start Command | npm start |
| Health Check Path | /api/health |

Cấu hình các biến môi trường trực tiếp trên Render.

Production sử dụng NODE_ENV=production và database riêng.

### Frontend – Vercel

| Cấu hình | Giá trị |
|---|---|
| Framework | Vite |
| Root Directory | client |
| Build Command | npm run build |
| Output Directory | dist |

Biến môi trường:

```env
VITE_API_URL=https://boarding-house-nhom13-api.onrender.com/api
```

Cấu hình SPA rewrite để hỗ trợ React Router khi truy cập trực tiếp các route.

## 15. Phân công thành viên

| Thành viên | Tỷ lệ phân công | Trách nhiệm |
|---|---:|---|
| Nguyễn Hữu Anh Tài – A | 40% | Trưởng nhóm, Authentication, Tenant, Contract, Meter Reading, Invoice, tích hợp, kiểm thử và triển khai |
| Khánh – B | 30% | Building, Room, Dashboard, Reports |
| Bảo – C | 30% | Guest, Tenant Portal, Maintenance, Contact, giao diện và trải nghiệm người dùng |

Tỷ lệ trên là tỷ lệ phân công mục tiêu của nhóm.

Đóng góp thực tế được đối chiếu thông qua commit, pull request, mã nguồn và tài liệu bàn giao.

## 16. Tài liệu kỹ thuật

| Tài liệu | Nội dung |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | Kiến trúc hệ thống và ERD |
| [Test Report](docs/TEST_REPORT.md) | Báo cáo kiểm thử hệ thống |
| [Changelog](CHANGELOG.md) | Lịch sử phiên bản |
| [API Contract](docs/API_CONTRACT.md) | Quy ước API |
| [Authentication](docs/AUTHENTICATION.md) | Xác thực và phân quyền |
| [Module A Contributions](docs/contributions/A.md) | Minh chứng đóng góp trưởng nhóm |
| [Module B](docs/B.md) | Dãy trọ, phòng trọ và thống kê |
| [Tenant & Contract](docs/TENANT_CONTRACT.md) | Người thuê và hợp đồng |
| [Meter Reading](docs/METER_READING.md) | Quản lý điện nước |
| [Invoice & Payment](docs/INVOICE_PAYMENT.md) | Hóa đơn và thanh toán |
| [Module C](docs/contributions/C.md) | Tài liệu đóng góp Module C |
| [Module C Test Report](docs/contributions/C-test-run-20261128-0119.md) | Kết quả kiểm thử Module C |

## 17. Hạn chế và hướng phát triển

Các hướng phát triển đề xuất:

- Tích hợp cổng thanh toán trực tuyến.
- Thông báo hóa đơn qua email.
- Nhắc lịch thanh toán và gia hạn hợp đồng.
- Mở rộng báo cáo tài chính.
- Tối ưu kích thước Frontend bundle.
- Cải thiện hiệu năng và khả năng mở rộng.
- Bổ sung giám sát hệ thống và sao lưu tự động.
- Mở rộng phạm vi kiểm thử tự động.

## 18. Phiên bản

Phiên bản mục tiêu: v1.0.0.

Trạng thái: chuẩn bị phát hành phiên bản đồ án cuối kỳ.

---

Boarding House Management – Nhóm 12

Học viện Công nghệ Bưu chính Viễn thông (PTIT).
