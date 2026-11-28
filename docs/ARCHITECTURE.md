# Kiến trúc hệ thống – Boarding House Management

- Đồ án: Lập trình Web.
- Nhóm: 13.
- Trường: Học viện Công nghệ Bưu chính Viễn thông (PTIT).
- Phiên bản mục tiêu: v1.0.0.

## 1. Tổng quan kiến trúc

Hệ thống được xây dựng theo kiến trúc Client–Server,
sử dụng REST API để trao đổi dữ liệu giữa Frontend
và Backend.

Frontend sử dụng React và Vite.
Backend sử dụng Node.js và Express.
MongoDB Atlas lưu trữ dữ liệu nghiệp vụ.
Cloudinary hỗ trợ lưu trữ hình ảnh.

```mermaid
flowchart TD
    U[Guest / Owner / Tenant]
    FE[React Frontend]
    API[Express REST API]
    MW[Middleware]
    CT[Controllers]
    SV[Services]
    MD[Mongoose Models]
    DB[(MongoDB Atlas)]
    CL[Cloudinary]

    U --> FE
    FE -->|Axios - HTTP - JSON| API
    API --> MW
    MW --> CT
    CT --> SV
    CT --> MD
    SV --> MD
    MD --> DB
    SV --> CL
```

Một số Controller sử dụng Service để xử lý nghiệp vụ.
Các Controller khác có thể truy cập Model trực tiếp.

## 2. Kiến trúc Backend

### 2.1. Cấu trúc thư mục

| Thành phần | Trách nhiệm |
|---|---|
| config | Cấu hình MongoDB và Cloudinary |
| routes | Định nghĩa REST API |
| middlewares | Xác thực, phân quyền, upload và rate limiting |
| controllers | Tiếp nhận request và xử lý nghiệp vụ |
| services | Tách riêng các nghiệp vụ có thể tái sử dụng |
| models | Định nghĩa Mongoose Schema |
| seed | Tạo dữ liệu demo và dữ liệu kiểm thử |
| utils | Các tiện ích hỗ trợ |
| app.js | Khởi tạo ứng dụng Express |
| server.js | Kết nối database và khởi động server |

### 2.2. Quy trình khởi động

1. Đọc biến môi trường bằng dotenv.
2. Khởi tạo ứng dụng Express.
3. Kết nối MongoDB thông qua connectDB.
4. Khởi động HTTP Server sau khi kết nối thành công.
5. Lắng nghe lỗi khởi động.
6. Thoát tiến trình với mã lỗi 1 nếu khởi động thất bại.

### 2.3. Middleware toàn cục

Ứng dụng cấu hình:

- Helmet.
- CORS theo CLIENT_URL.
- JSON body parser với giới hạn 1 MB.
- URL-encoded body parser.
- Middleware xử lý route không tồn tại.
- Middleware xử lý lỗi tập trung.

Route không tồn tại trả HTTP 404.

Middleware xử lý lỗi sử dụng err.status nếu có,
nếu không sử dụng HTTP 500.

Thông báo lỗi nội bộ không được trả trực tiếp cho client
thông qua middleware xử lý lỗi tập trung.

### 2.4. Các API prefix

| API Prefix | Phạm vi |
|---|---|
| /api/health | Kiểm tra trạng thái HTTP API |
| /api/auth | Xác thực |
| /api/tenants | Quản lý người thuê |
| /api/contracts | Quản lý hợp đồng |
| /api/meter-readings | Quản lý điện nước |
| /api/invoices | Quản lý hóa đơn |
| /api/buildings | Quản lý dãy trọ |
| /api/rooms | Quản lý phòng |
| /api/public | Dữ liệu công khai |
| /api/contacts | Liên hệ và yêu cầu thuê |
| /api/tenant | Tenant Portal |
| /api/dashboard/tenant | Dashboard người thuê |
| /api/dashboard | Dashboard và thống kê |
| /api/maintenance | Yêu cầu sửa chữa |

Health Check phản ánh khả năng phản hồi của HTTP API,
không trực tiếp thực hiện truy vấn kiểm tra MongoDB.

### 2.5. Middleware chuyên biệt

- authMiddleware.js
- roleMiddleware.js
- rateLimiter.js
- uploadMiddleware.js

Các middleware chuyên biệt được sử dụng theo yêu cầu
của từng route.

### 2.6. Services

| File | Phạm vi nghiệp vụ |
|---|---|
| contactService.js | Liên hệ |
| dashboardService.js | Dashboard và thống kê |
| imageService.js | Xử lý hình ảnh |
| maintenanceService.js | Yêu cầu sửa chữa |
| publicService.js | Dữ liệu công khai |
| roomService.js | Quản lý phòng |
| tenantService.js | Người thuê |

## 3. Kiến trúc Frontend

Frontend được tổ chức theo component và nhóm nghiệp vụ.

| Thư mục | Trách nhiệm |
|---|---|
| api | Giao tiếp Backend |
| assets | Hình ảnh và font |
| components | Component tái sử dụng |
| context | Context của ứng dụng |
| hooks | Custom Hooks |
| layouts | Bố cục theo nhóm người dùng |
| pages | Các trang chức năng |
| routes | Điều hướng và bảo vệ route |
| store | Quản lý trạng thái Redux |
| styles | CSS và theme |
| utils | Hàm tiện ích |

### 3.1. Layouts

- GuestLayout.jsx
- OwnerLayout.jsx
- TenantLayout.jsx

### 3.2. Redux Store

- authSlice.js
- invoiceSlice.js
- readingSlice.js

Redux Toolkit được sử dụng cho các nhóm trạng thái
xác thực, hóa đơn và chỉ số điện nước.

### 3.3. Custom Hooks

| Hook | Nhóm trách nhiệm |
|---|---|
| useDebounce | Hỗ trợ debounce |
| useFetch | Hỗ trợ lấy dữ liệu |
| useTenantResource | Tài nguyên Tenant |
| useTheme | Giao diện và theme |

### 3.4. Routing

AppRoutes.jsx định nghĩa hệ thống route.

ProtectedRoute.jsx hỗ trợ kiểm soát truy cập
ở phía Frontend.

Việc bảo vệ route phía Frontend không thay thế
kiểm tra quyền truy cập ở Backend.

### 3.5. Theme

ThemeContext.jsx và useTheme.js hỗ trợ quản lý theme.

ThemeToggle.jsx cung cấp giao diện chuyển đổi theme.

### 3.6. Xuất hóa đơn

Các thành phần liên quan:

- DownloadInvoicePdfButton.jsx
- invoicePdf.js
- printInvoice.js
- invoice.js

Ứng dụng có sử dụng jsPDF và tài nguyên font Noto Sans
để phục vụ chức năng xuất hóa đơn.

## 4. Thiết kế cơ sở dữ liệu

MongoDB sử dụng document và ObjectId để lưu trữ
và tham chiếu các thực thể nghiệp vụ.

Hệ thống có tám Mongoose Model chính:

1. User
2. Building
3. Room
4. Contract
5. MeterReading
6. Invoice
7. Maintenance
8. Contact

Tất cả tám schema đều bật timestamps,
tạo các trường createdAt và updatedAt.

Các trường ObjectId có ref xác định Model được tham chiếu.

MongoDB không tự động thực thi khóa ngoại như
cơ sở dữ liệu quan hệ. Tính hợp lệ của tham chiếu
cần được kiểm soát trong tầng nghiệp vụ.

## 5. ERD chi tiết

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        String fullName
        String email UK
        String password
        String phone
        String role
        String avatar
        Boolean isActive
    }

    BUILDING {
        ObjectId _id PK
        ObjectId ownerId FK
        String name
        String address
        String description
        Number electricityPrice
        Number waterPrice
        Boolean isActive
    }

    ROOM {
        ObjectId _id PK
        ObjectId buildingId FK
        String roomNumber
        Number floor
        Number area
        Number price
        Number maxOccupants
        String status
        String description
        String images
    }

    CONTRACT {
        ObjectId _id PK
        ObjectId roomId FK
        ObjectId tenantId FK
        ObjectId ownerId FK
        Date startDate
        Date endDate
        Number monthlyRent
        Number deposit
        String status
        String note
    }

    METER_READING {
        ObjectId _id PK
        ObjectId roomId FK
        Number month
        Number year
        Number electricityOld
        Number electricityNew
        Number waterOld
        Number waterNew
        String note
    }

    INVOICE {
        ObjectId _id PK
        ObjectId contractId FK
        ObjectId roomId FK
        ObjectId tenantId FK
        Number month
        Number year
        Number roomFee
        Number electricityFee
        Number waterFee
        Number otherFee
        Number totalAmount
        Date dueDate
        Date paidAt
        String status
        String note
    }

    MAINTENANCE {
        ObjectId _id PK
        ObjectId roomId FK
        ObjectId tenantId FK
        String title
        String description
        String images
        String priority
        String status
        String ownerNote
        Date completedAt
    }

    CONTACT {
        ObjectId _id PK
        ObjectId roomId FK
        ObjectId ownerId FK
        ObjectId tenantId FK
        String type
        String name
        String phone
        String message
        String status
    }

    USER ||--o{ BUILDING : owns
    BUILDING ||--o{ ROOM : contains

    USER ||--o{ CONTRACT : owns_contract
    USER ||--o{ CONTRACT : rents
    ROOM ||--o{ CONTRACT : has

    ROOM ||--o{ METER_READING : records

    CONTRACT ||--o{ INVOICE : generates
    ROOM ||--o{ INVOICE : bills
    USER ||--o{ INVOICE : receives

    ROOM ||--o{ MAINTENANCE : has
    USER ||--o{ MAINTENANCE : submits

    ROOM ||--o{ CONTACT : concerns
    USER ||--o{ CONTACT : receives
    USER o|--o{ CONTACT : submits
```

Ghi chú:

- PK và FK được sử dụng theo nghĩa thiết kế dữ liệu
  logic để minh họa quan hệ.
- Các trường FK là ObjectId reference trong MongoDB.
- images trong Room và Maintenance có kiểu String array.
- tenantId của Contact có thể null.
- Các trường timestamps được lược bỏ khỏi sơ đồ.
- Những ràng buộc unique kết hợp được mô tả riêng.

## 6. Quan hệ giữa các thực thể

| Model | Trường tham chiếu | Model đích |
|---|---|---|
| Building | ownerId | User |
| Room | buildingId | Building |
| Contract | ownerId | User |
| Contract | tenantId | User |
| Contract | roomId | Room |
| MeterReading | roomId | Room |
| Invoice | contractId | Contract |
| Invoice | roomId | Room |
| Invoice | tenantId | User |
| Maintenance | roomId | Room |
| Maintenance | tenantId | User |
| Contact | ownerId | User |
| Contact | tenantId | User |
| Contact | roomId | Room |

## 7. Ràng buộc dữ liệu

### 7.1. Unique Index

| Model | Index | Mục đích |
|---|---|---|
| User | email | Không trùng email |
| Room | buildingId + roomNumber | Không trùng mã phòng trong cùng dãy |
| MeterReading | roomId + month + year | Một bản ghi điện nước mỗi phòng mỗi tháng |
| Invoice | contractId + month + year | Một hóa đơn mỗi hợp đồng mỗi tháng |
| Contact | tenantId + roomId | Không trùng yêu cầu thuê đang mở |

Unique Index của Contact là Partial Unique Index.

Điều kiện áp dụng:

- type = rental.
- status thuộc new hoặc contacted.

Nhờ đó một Tenant không thể có nhiều yêu cầu thuê
đang mở cho cùng một phòng khi index được tạo thành công.

Yêu cầu đã closed không thuộc phạm vi index này.

### 7.2. Index hỗ trợ truy vấn

Các index được định nghĩa trên những trường như:

- Building.ownerId.
- Room.buildingId.
- Contract.roomId.
- Contract.tenantId.
- MeterReading.roomId.
- Invoice.tenantId.
- Maintenance.tenantId.
- Contact.ownerId.

Contact còn có Compound Index:

```javascript
{
    ownerId: 1,
    status: 1,
    createdAt: -1
}
```

Index này hỗ trợ truy vấn danh sách liên hệ
theo chủ trọ, trạng thái và thời điểm tạo.

### 7.3. Validation tại Schema

Các cơ chế được sử dụng:

- required.
- enum.
- min.
- max.
- minlength.
- maxlength.
- trim.
- match.
- default.

Các trường chi phí có giới hạn tối thiểu bằng 0.

Tháng của hóa đơn và chỉ số điện nước
được giới hạn từ 1 đến 12.

Email được chuẩn hóa lowercase.

Mật khẩu không được lựa chọn mặc định
trong truy vấn User nhờ select: false.

## 8. Các trạng thái nghiệp vụ

### User

- owner
- tenant

Guest là khách chưa xác thực,
không phải role trong User Schema.

### Room

- available
- occupied
- maintenance

### Contract

- pending
- active
- expired
- terminated

### Invoice

- unpaid
- paid
- overdue

### Maintenance

- pending
- processing
- completed
- rejected

Mức độ ưu tiên:

- low
- medium
- high

### Contact

Loại liên hệ:

- contact
- rental

Trạng thái:

- new
- contacted
- closed

Enum kiểm soát tập giá trị hợp lệ.

Quy tắc chuyển đổi giữa các trạng thái được kiểm soát
ở tầng nghiệp vụ, không chỉ dựa vào enum của Schema.

## 9. Xác thực và phân quyền

Hệ thống sử dụng JWT và bcryptjs.

Luồng xác thực tổng quan:

```mermaid
sequenceDiagram
    actor User
    participant Client as React Client
    participant API as Express API
    participant DB as MongoDB

    User->>Client: Nhập thông tin đăng nhập
    Client->>API: Gửi thông tin xác thực
    API->>DB: Tìm tài khoản
    DB-->>API: Dữ liệu tài khoản
    API->>API: Kiểm tra mật khẩu
    API-->>Client: JWT nếu hợp lệ
    Client->>API: Request có token
    API->>API: Kiểm tra token và quyền truy cập
    API-->>Client: Trả kết quả
```

Các thành phần liên quan:

- authController.js.
- authMiddleware.js.
- roleMiddleware.js.
- authRoutes.js.
- authApi.js.
- authSlice.js.
- ProtectedRoute.jsx.

Phân quyền phải kết hợp với kiểm tra quyền sở hữu
tài nguyên ở Backend.

Chi tiết API xác thực xem AUTHENTICATION.md.

## 10. Luồng đăng ký thuê phòng

```mermaid
sequenceDiagram
    actor T as Tenant
    participant F as Frontend
    participant A as Backend
    participant D as MongoDB
    actor O as Owner

    T->>F: Tìm phòng và gửi yêu cầu thuê
    F->>A: Gửi request có xác thực
    A->>A: Kiểm tra tài khoản và dữ liệu
    A->>D: Lưu yêu cầu thuê
    D-->>A: Kết quả
    A-->>F: Trạng thái yêu cầu
    O->>F: Xem yêu cầu thuê
    F->>A: Lấy danh sách yêu cầu
    A->>D: Truy vấn dữ liệu của Owner
    D-->>A: Danh sách yêu cầu
    A-->>F: Hiển thị yêu cầu
    O->>F: Tạo hợp đồng
    F->>A: Gửi thông tin hợp đồng
    A->>D: Xử lý dữ liệu hợp đồng
    A-->>F: Trả kết quả
```

Các thành phần liên quan:

- Contact.js.
- Contract.js.
- rentalRequestController.js.
- contractController.js.
- RentalRequestForm.jsx.
- TenantRentalRequests.jsx.
- OwnerContacts.jsx.
- CreateContractModal.jsx.

Contact lưu thông tin yêu cầu thuê,
người gửi, phòng và chủ trọ liên quan.

Sơ đồ mô tả luồng nghiệp vụ mức tổng quan,
không biểu diễn toàn bộ nhánh xử lý lỗi.

## 11. Luồng điện nước và hóa đơn

```mermaid
flowchart TD
    A[Owner quản lý hợp đồng]
    B[Nhập chỉ số điện nước]
    C[Tạo hóa đơn theo tháng]
    D[Tính chi phí]
    E[Lưu hóa đơn]
    F[Tenant xem hoặc tải PDF]
    G[Owner xác nhận thanh toán]
    H[Thống kê doanh thu và công nợ]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    E --> G
    G --> H
```

Công thức nghiệp vụ tổng quan:

- Điện tiêu thụ = chỉ số điện mới - chỉ số điện cũ.
- Nước tiêu thụ = chỉ số nước mới - chỉ số nước cũ.
- Tiền điện = điện tiêu thụ x đơn giá điện.
- Tiền nước = nước tiêu thụ x đơn giá nước.
- Tổng tiền = tiền phòng + tiền điện + tiền nước + phí khác.

Chi tiết xử lý nghiệp vụ:

- METER_READING.md.
- INVOICE_PAYMENT.md.

## 12. Luồng sửa chữa

```mermaid
flowchart TD
    A[Tenant gửi yêu cầu sửa chữa]
    B[Backend tiếp nhận]
    C[Lưu thông tin yêu cầu]
    D[Owner xem yêu cầu]
    E[Owner cập nhật trạng thái]
    F[Tenant theo dõi kết quả]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

Các thành phần liên quan:

- Maintenance.js.
- maintenanceController.js.
- maintenanceService.js.
- uploadMiddleware.js.
- imageService.js.
- MaintenanceForm.jsx.
- TenantMaintenance.jsx.
- OwnerRepairs.jsx.

Hình ảnh có thể được lưu trên Cloudinary
và tham chiếu thông qua URL trong database.

## 13. Kiến trúc triển khai

```mermaid
flowchart LR
    U[Web Browser]
    V[Vercel Frontend]
    R[Render Backend]
    M[(MongoDB Atlas)]
    C[Cloudinary]

    U -->|HTTPS| V
    U -->|REST API HTTPS| R
    R --> M
    R --> C
```

### Frontend

- Hosting: Vercel.
- Framework: Vite.
- Root Directory: client.
- Build Command: npm run build.
- Output Directory: dist.

### Backend

- Hosting: Render.
- Root Directory: server.
- Build Command: npm ci.
- Start Command: npm start.
- Health Check: /api/health.

### Database

MongoDB Atlas.

Tách database development, test, demo và production
theo cấu hình môi trường.

### Image Storage

Cloudinary.

Không lưu API Secret trong mã nguồn Frontend.

## 14. Bảo mật

Các cơ chế bảo mật hiện có:

- JWT Authentication.
- Băm mật khẩu bằng bcryptjs.
- Phân quyền Owner và Tenant.
- Middleware xác thực.
- Middleware phân quyền.
- Helmet.
- CORS.
- Rate limiting theo cấu hình route.
- Schema validation.
- Kiểm tra dữ liệu đầu vào.
- Biến môi trường.
- Giới hạn JSON request body.
- Ẩn password mặc định trong truy vấn User.
- Xử lý lỗi tập trung.

Các cơ chế này cần kết hợp với kiểm tra quyền sở hữu,
kiểm tra nghiệp vụ và quản lý khóa bí mật.

Không coi các cơ chế hiện có là bằng chứng rằng
hệ thống đã loại bỏ toàn bộ lỗ hổng bảo mật.

## 15. Tính toàn vẹn dữ liệu

Hệ thống sử dụng:

- ObjectId reference.
- Schema validation.
- Unique Index.
- Compound Index.
- Partial Unique Index.
- Các kiểm tra nghiệp vụ tại Backend.

Script seedDemo.js sử dụng transaction
để tạo dữ liệu demo.

Không suy rộng rằng tất cả API nghiệp vụ
đều sử dụng transaction nếu chưa kiểm tra mã nguồn.

## 16. Kiểm thử và chất lượng

Kết quả kiểm thử hồi quy Backend đã ghi nhận:

- 164 PASS.
- 0 FAIL.
- 0 SKIP.

Số liệu bao gồm các suite cha của Node Test Runner.

Nhóm kiểm thử:

- Authentication.
- Tenant.
- Contract.
- Meter Reading.
- Invoice và Payment.

Module C Smoke Test:

- 56 PASS.
- 0 FAIL.
- 1 SKIP.

Frontend:

- Build thành công.
- 0 lint errors.
- 6 lint warnings.
- Còn cảnh báo kích thước JavaScript chunk.

## 17. Hạn chế và hướng phát triển

- Tối ưu kích thước Frontend bundle.
- Tăng phạm vi kiểm thử tự động.
- Bổ sung giám sát và cảnh báo hệ thống.
- Kiểm tra tính toàn vẹn dữ liệu liên collection.
- Tăng cường xử lý các tình huống truy cập đồng thời.
- Bổ sung thanh toán trực tuyến.
- Bổ sung thông báo và nhắc lịch thanh toán.
- Mở rộng chức năng báo cáo tài chính.
- Hoàn thiện chiến lược sao lưu và phục hồi dữ liệu.

## 18. Tài liệu liên quan

- [API Contract](API_CONTRACT.md)
- [Authentication](AUTHENTICATION.md)
- [Module B](B.md)
- [Tenant & Contract](TENANT_CONTRACT.md)
- [Meter Reading](METER_READING.md)
- [Invoice & Payment](INVOICE_PAYMENT.md)
- [Module C](contributions/C.md)
- [Module C Test Report](contributions/C-test-run-20261128-0119.md)