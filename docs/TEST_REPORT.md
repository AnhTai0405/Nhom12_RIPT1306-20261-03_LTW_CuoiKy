# Báo cáo kiểm thử hệ thống

## 1. Thông tin dự án

| Hạng mục | Thông tin |
|---|---|
| Đề tài | Boarding House Management |
| Nhóm | 13 |
| Môn học | Lập trình Web |
| Trường | Học viện Công nghệ Bưu chính Viễn thông |
| Phiên bản mục tiêu | v1.0.0 |
| Phương pháp | Automated Testing và Manual Testing |

## 2. Mục tiêu kiểm thử

- Kiểm tra tính chính xác của nghiệp vụ.
- Kiểm tra xác thực và phân quyền.
- Kiểm tra quyền sở hữu tài nguyên.
- Kiểm tra dữ liệu đầu vào.
- Kiểm tra các trường hợp ngoại lệ.
- Kiểm tra tính toàn vẹn dữ liệu.
- Kiểm tra khả năng tích hợp giữa các module.
- Kiểm tra giao diện người dùng.
- Kiểm tra khả năng triển khai hệ thống.

## 3. Môi trường kiểm thử

| Thành phần | Công nghệ |
|---|---|
| Backend | Node.js, Express.js |
| Frontend | React, Vite |
| Database | MongoDB Atlas |
| Automated Testing | Node Test Runner |
| Smoke Testing | PowerShell |
| Static Analysis | Oxlint |
| Build Tool | Vite |
| Manual Testing | Trình duyệt web |

Môi trường phát triển hiện tại:

- Node.js: v24.19.0.
- npm: 11.17.0.

Database được tách theo mục đích sử dụng:

- boarding_house: Production.
- boarding_house_rental_test: Kiểm thử.
- boarding_house_demo: Dữ liệu trình diễn.

Không sử dụng database production để chạy các script
kiểm thử có khả năng thay đổi hoặc xóa dữ liệu.

## 4. Chiến lược kiểm thử

### 4.1. Automated Testing

Sử dụng Node Test Runner để kiểm thử các chức năng
Backend thuộc Module A.

Các nhóm kiểm thử:

- Authentication.
- Tenant Management.
- Contract Management.
- Meter Reading.
- Invoice and Payment.

### 4.2. Smoke Testing

Kiểm tra các API và nghiệp vụ chính của Module C.

Script:

server/tests/c-module-smoke.ps1

### 4.3. Manual Testing

Kiểm thử trực tiếp trên giao diện web.

Phạm vi gồm các chức năng của Guest, Owner và Tenant.

### 4.4. Regression Testing

Kiểm thử hồi quy sau khi tích hợp các module
và bổ sung chức năng yêu cầu thuê phòng.

Mục tiêu là phát hiện lỗi ảnh hưởng đến
những chức năng đã hoạt động trước đó.

## 5. Danh sách file kiểm thử

| File | Phạm vi |
|---|---|
| auth.test.js | Xác thực và tài khoản |
| tenant.test.js | Quản lý người thuê |
| contract.test.js | Quản lý hợp đồng |
| meterReading.test.js | Quản lý điện nước |
| invoice.test.js | Hóa đơn và thanh toán |
| c-module-smoke.ps1 | Smoke Test Module C |

Các file nằm trong thư mục server/tests.

## 6. Kết quả Backend Regression Test

Kết quả đã ghi nhận sau khi tích hợp chức năng
yêu cầu thuê phòng vào develop.

| Nhóm kiểm thử | Số test PASS |
|---|---:|
| Authentication | 13 |
| Tenant Management | 16 |
| Contract Management | 46 |
| Meter Reading | 35 |
| Invoice and Payment | 54 |
| Tổng cộng | 164 |

### Tổng hợp

| Chỉ số | Kết quả |
|---|---:|
| Passed | 164 |
| Failed | 0 |
| Skipped | 0 |
| Pass Rate | 100% |

Số liệu trên bao gồm các suite cha được
Node Test Runner tính trong kết quả kiểm thử.

Đây là kết quả của lần chạy hồi quy đã ghi nhận,
không phải kết quả của một lần chạy mới
trên branch release/v1.0.0.

### Biểu đồ kết quả

```mermaid
pie showData
    title Phân bố kết quả Backend Regression Test
    "Authentication" : 13
    "Tenant Management" : 16
    "Contract Management" : 46
    "Meter Reading" : 35
    "Invoice and Payment" : 54
```

## 7. Phạm vi kiểm thử nghiệp vụ

Bảng dưới đây mô tả các nhóm nghiệp vụ trọng tâm
cần được kiểm tra và đối chiếu với mã nguồn test.

### 7.1. Authentication

- Đăng ký tài khoản.
- Đăng nhập.
- Kiểm tra thông tin xác thực.
- Kiểm tra JWT.
- Phân quyền người dùng.
- Kiểm tra dữ liệu tài khoản.

### 7.2. Tenant Management

- Quản lý thông tin người thuê.
- Kiểm tra dữ liệu đầu vào.
- Kiểm tra quyền truy cập.
- Kiểm tra quyền sở hữu dữ liệu.

### 7.3. Contract Management

- Tạo hợp đồng.
- Xem thông tin hợp đồng.
- Cập nhật và gia hạn hợp đồng.
- Chấm dứt hợp đồng.
- Kiểm tra trạng thái phòng.
- Kiểm tra thời gian hợp đồng.
- Kiểm tra các ràng buộc nghiệp vụ.

### 7.4. Meter Reading

- Nhập chỉ số điện nước.
- Kiểm tra chỉ số đầu vào.
- Kiểm tra tháng và năm.
- Kiểm tra bản ghi trùng lặp.
- Nhập chỉ số hàng loạt.
- Kiểm tra quyền sở hữu phòng.

### 7.5. Invoice and Payment

- Tạo hóa đơn.
- Tính tiền phòng.
- Tính tiền điện.
- Tính tiền nước.
- Tính các khoản phí khác.
- Kiểm tra hóa đơn trùng lặp.
- Xác nhận thanh toán.
- Kiểm tra trạng thái hóa đơn.
- Kiểm tra quyền truy cập dữ liệu.

Các mục trên là phạm vi nghiệp vụ tổng quan,
không phải danh sách đầy đủ tên từng test case.

## 8. Kết quả kiểm thử Module B

Module B phụ trách:

- Building Management.
- Room Management.
- Owner Dashboard.
- Reports.

Nhóm đã thực hiện kiểm thử thủ công
và xác nhận các chức năng hoạt động.

Các nhóm chức năng được nghiệm thu ở mức tổng quan:

| Chức năng | Phương pháp |
|---|---|
| Quản lý dãy trọ | Manual Testing |
| Quản lý phòng trọ | Manual Testing |
| Tìm kiếm và lọc | Manual Testing |
| Dashboard | Manual Testing |
| Báo cáo doanh thu | Manual Testing |
| Thống kê công nợ | Manual Testing |
| Tỷ lệ lấp đầy | Manual Testing |

Tài liệu liên quan:

[Module B](B.md)

Không cộng kết quả kiểm thử thủ công của Module B
vào số lượng automated test của Module A.

## 9. Kết quả kiểm thử Module C

Module C sử dụng Smoke Test để kiểm tra
các chức năng Guest, Tenant Portal,
Maintenance và Contact.

| Chỉ số | Kết quả |
|---|---:|
| Passed | 56 |
| Failed | 0 |
| Skipped | 1 |

Test bị SKIP liên quan đến điều kiện dữ liệu
kiểm thử hóa đơn giữa các Tenant.

Không tính test bị SKIP là test đã PASS.

Chi tiết kết quả:

[Module C Smoke Test Report](contributions/C-test-run-20261128-0119.md)

Tài liệu đóng góp:

[Module C Contributions](contributions/C.md)

## 10. Kiểm thử tích hợp

Các module được tích hợp trên branch develop.

Những luồng nghiệp vụ liên module tiêu biểu:

### 10.1. Luồng thuê phòng

```mermaid
flowchart TD
    A[Tenant tìm phòng]
    B[Gửi yêu cầu thuê]
    C[Owner tiếp nhận]
    D[Tạo hợp đồng]
    E[Quản lý phòng]
    F[Tenant xem hợp đồng]

    A --> B --> C --> D --> E --> F
```

### 10.2. Luồng quản lý hóa đơn

```mermaid
flowchart TD
    A[Hợp đồng]
    B[Chỉ số điện nước]
    C[Hóa đơn]
    D[Tenant xem hóa đơn]
    E[Owner xác nhận thanh toán]
    F[Dashboard và Reports]

    A --> B --> C
    C --> D
    C --> E --> F
```

### 10.3. Luồng xử lý sửa chữa

```mermaid
flowchart TD
    A[Tenant gửi yêu cầu]
    B[Owner tiếp nhận]
    C[Cập nhật trạng thái]
    D[Tenant theo dõi kết quả]

    A --> B --> C --> D
```

Nhóm đã kiểm tra website sau quá trình tích hợp
và xác nhận các chức năng hoạt động.

Các sơ đồ mô tả luồng nghiệp vụ tổng quan,
không thay thế nhật ký kiểm thử từng bước.

## 11. Kiểm tra Frontend

### 11.1. Static Analysis

Lệnh:

```bash
npm --prefix client run lint
```

Kết quả đã ghi nhận:

| Chỉ số | Kết quả |
|---|---:|
| Errors | 0 |
| Warnings | 6 |

### 11.2. Production Build

Lệnh:

```bash
npm --prefix client run build
```

Kết quả đã ghi nhận:

- Build thành công.
- 403 modules transformed.
- JavaScript chunk khoảng 548.72 KB.
- Còn cảnh báo kích thước chunk.

Cảnh báo kích thước bundle không làm quá trình
build thất bại nhưng cần được xem xét khi tối ưu
hiệu năng Frontend.

## 12. Kiểm tra dữ liệu demo

Script:

server/src/seed/seedDemo.js

Kết quả đã ghi nhận:

SEED DEMO SUCCESS

| Collection | Số bản ghi |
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

Script sử dụng database demo riêng biệt
và có cơ chế kiểm tra database trước khi tạo dữ liệu.

Kết quả seed thành công chứng minh quá trình
khởi tạo bộ dữ liệu demo đã hoàn tất,
không thay thế kiểm thử chức năng.

## 13. Kiểm tra triển khai

### Frontend

https://nhom13-ltw-cuoi-ky.vercel.app/

### Backend

https://boarding-house-nhom13-api.onrender.com

### Health Check

https://boarding-house-nhom13-api.onrender.com/api/health

Hệ thống đã được triển khai trên Vercel và Render.

Nhóm đã xác nhận website hoạt động
sau khi tích hợp chức năng yêu cầu thuê phòng.

Cần thực hiện kiểm tra nhanh sau khi
phát hành phiên bản cuối cùng.

## 14. Tổng hợp kết quả

| Hạng mục | Kết quả đã ghi nhận |
|---|---|
| Backend Regression | 164 PASS, 0 FAIL, 0 SKIP |
| Module B | Đã nghiệm thu thủ công |
| Module C Smoke Test | 56 PASS, 0 FAIL, 1 SKIP |
| Frontend Lint | 0 errors, 6 warnings |
| Frontend Build | Thành công |
| Demo Seed | 82 bản ghi |
| Integration Testing | Đã nghiệm thu |
| Deployment | Đã triển khai |

Các kết quả thuộc những phương pháp
và thời điểm kiểm thử khác nhau.

Không cộng gộp thành một tỷ lệ bao phủ
kiểm thử toàn hệ thống.

## 15. Hạn chế kiểm thử

- Chưa có số liệu Code Coverage chính thức.
- Còn một test bị SKIP trong Module C.
- Frontend còn 6 lint warnings.
- Frontend còn cảnh báo kích thước bundle.
- Chưa có kết quả Load Testing chính thức.
- Chưa có kết quả kiểm thử bảo mật chuyên sâu.
- Chưa có bộ End-to-End Test tự động toàn diện.
- Chưa có kết quả kiểm thử trình duyệt đầy đủ.

## 16. Hướng cải thiện

- Bổ sung Code Coverage.
- Mở rộng automated test cho Module B và C.
- Bổ sung End-to-End Test.
- Kiểm thử tình huống truy cập đồng thời.
- Kiểm thử hiệu năng và tải.
- Tăng phạm vi kiểm thử bảo mật.
- Tối ưu JavaScript bundle.
- Tích hợp kiểm thử tự động vào CI/CD.

## 17. Hướng dẫn chạy kiểm thử

Trước khi chạy test:

1. Sử dụng database test riêng.
2. Kiểm tra cấu hình server/.env.
3. Không sử dụng database production.
4. Kiểm tra yêu cầu dữ liệu của từng bộ test.

Chạy toàn bộ Backend Test:

```bash
npm --prefix server test
```

Chạy từng nhóm:

```bash
npm --prefix server run test:auth
npm --prefix server run test:tenant
npm --prefix server run test:contract
npm --prefix server run test:meter
npm --prefix server run test:invoice
```

Kiểm tra Frontend:

```bash
npm --prefix client run lint
npm --prefix client run build
```

Đối với Module C Smoke Test,
tham khảo tài liệu kiểm thử và tham số
được định nghĩa trong script tương ứng.

## 18. Kết luận

Các kết quả kiểm thử đã ghi nhận cho thấy
những chức năng chính của hệ thống hoạt động
theo phạm vi nghiệp vụ đã được nghiệm thu.

Backend Regression Test đạt 164 PASS
và không ghi nhận test thất bại.

Frontend có thể build thành công.

Database demo được khởi tạo thành công
với 82 bản ghi thuộc tám collection.

Hệ thống đã sẵn sàng cho bước kiểm tra bảo mật,
chốt phiên bản và nghiệm thu cuối cùng.

---

Boarding House Management – Nhóm 13

Học viện Công nghệ Bưu chính Viễn thông (PTIT).