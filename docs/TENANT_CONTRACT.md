
# Tenant & Contract Management

## 1. Module Information

- Project: Boarding House Management
- Team: Nhóm 12
- Module: A2 - Tenant & Contract Management
- Branch: feature/a-core
- Database: MongoDB Atlas
- Backend: Node.js, Express, Mongoose
- Frontend: React, Axios
- Authentication: JWT
- Testing: Node.js Test Runner

## 2. Module Objectives

Module A2 cung cấp các chức năng quản lý người thuê
và hợp đồng thuê phòng cho chủ trọ.

Các mục tiêu chính:

- Quản lý danh sách người thuê.
- Xem thông tin và lịch sử hợp đồng.
- Quản lý hợp đồng thuê phòng.
- Tạo, chỉnh sửa và gia hạn hợp đồng.
- Kết thúc và xác nhận hợp đồng hết hạn.
- Đồng bộ trạng thái phòng trọ.
- Kiểm soát quyền truy cập dữ liệu.
- Đảm bảo tính nhất quán của database.

## 3. System Architecture

Frontend React
    -> Axios API Client
    -> Express Router
    -> Authentication Middleware
    -> Authorization Middleware
    -> Controller
    -> Mongoose Models
    -> MongoDB Atlas

## 4. Database Models

### User

- fullName
- email
- password
- phone
- role
- avatar
- isActive

### Building

- ownerId
- name
- address
- description
- electricityPrice
- waterPrice
- isActive

### Room

- buildingId
- roomNumber
- floor
- area
- price
- maxOccupants
- status
- description
- images

### Contract

- roomId
- tenantId
- ownerId
- startDate
- endDate
- monthlyRent
- deposit
- status
- note

## 5. Database Relationships

- User (Owner) 1:N Building
- Building 1:N Room
- Room 1:N Contract
- User (Tenant) 1:N Contract
- User (Owner) 1:N Contract

Một phòng có thể có nhiều hợp đồng trong lịch sử,
nhưng không được có nhiều hợp đồng chưa kết thúc
theo các quy tắc nghiệp vụ hiện tại.

## 6. Tenant Management API

Base URL:

http://localhost:5000/api

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /tenants | Lấy danh sách người thuê |
| GET | /tenants/:id | Lấy chi tiết người thuê |

Yêu cầu xác thực JWT và quyền owner.

Owner chỉ được truy cập người thuê có hợp đồng
thuộc phạm vi quản lý của mình.

API không trả về mật khẩu người dùng.

## 7. Contract Management API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /contracts | Danh sách hợp đồng |
| GET | /contracts/options | Dữ liệu hỗ trợ tạo hợp đồng |
| GET | /contracts/:id | Chi tiết hợp đồng |
| POST | /contracts | Tạo hợp đồng |
| PUT | /contracts/:id | Cập nhật hợp đồng |

Tất cả endpoint yêu cầu JWT và quyền owner.

### Contract Status Filter

GET /contracts?status=active

Supported statuses:

- pending
- active
- expired
- terminated

## 8. Contract Creation

Owner thực hiện:

1. Chọn phòng trống thuộc quyền quản lý.
2. Nhập email hoặc ID người thuê.
3. Nhập ngày bắt đầu và ngày kết thúc.
4. Nhập tiền thuê, tiền cọc và ghi chú.
5. Gửi yêu cầu tạo hợp đồng.
6. Backend kiểm tra quyền và dữ liệu.
7. Backend thực hiện transaction.
8. Frontend tải lại danh sách hợp đồng.

Example request:

{
  "roomId": "ROOM_ID",
  "tenantEmail": "tenant@example.com",
  "startDate": "2026-12-01",
  "endDate": "2027-12-01",
  "monthlyRent": 3200000,
  "deposit": 3200000,
  "note": "Hop dong thue phong"
}

Có thể sử dụng tenantId thay cho tenantEmail.

Không gửi đồng thời cả hai trường.

## 9. Contract Lifecycle

Contract statuses:

- pending: Chờ hiệu lực.
- active: Đang hiệu lực.
- expired: Hết hạn.
- terminated: Đã kết thúc.

Room statuses:

- available: Phòng trống.
- occupied: Phòng đang được sử dụng.
- maintenance: Phòng đang bảo trì.

Khi tạo hợp đồng hiệu lực thành công,
trạng thái phòng được cập nhật thành occupied.

Khi kết thúc hoặc xác nhận hết hạn hợp đồng,
phòng được giải phóng nếu đủ điều kiện nghiệp vụ.

Hợp đồng đã kết thúc không được tiếp tục
chỉnh sửa hoặc gia hạn.

## 10. Contract Renewal

Owner có thể gia hạn hợp đồng đang hiệu lực.

Example:

PUT /contracts/:id

{
  "endDate": "2028-06-01"
}

Ngày kết thúc mới phải hợp lệ và lớn hơn
ngày kết thúc hiện tại.

## 11. Contract Editing

Các trường thông tin được hỗ trợ cập nhật:

- monthlyRent
- deposit
- note

Example:

{
  "monthlyRent": 3600000,
  "deposit": 4000000,
  "note": "Cap nhat hop dong"
}

Không cho phép thay đổi:

- ownerId
- tenantId
- roomId

## 12. Contract Termination

PUT /contracts/:id

{
  "status": "terminated"
}

Backend kiểm tra quyền truy cập,
trạng thái hợp đồng và điều kiện giải phóng phòng.

Frontend yêu cầu xác nhận trước khi thực hiện.

## 13. Contract Expiration

PUT /contracts/:id

{
  "status": "expired"
}

Chỉ xác nhận hết hạn khi hợp đồng
đã đến thời điểm kết thúc.

Việc xác nhận hết hạn hiện được thực hiện
thông qua thao tác cập nhật hợp đồng.

Chưa triển khai tác vụ tự động định kỳ.

## 14. Authentication and Authorization

Protected APIs require:

Authorization: Bearer <token>

Security rules:

- JWT phải hợp lệ và chưa hết hạn.
- Chỉ tài khoản owner được quản lý hợp đồng.
- Tenant không được tạo hoặc sửa hợp đồng.
- Owner không truy cập hợp đồng của Owner khác.
- Owner không tạo hợp đồng trên phòng của Owner khác.
- Không trả về mật khẩu trong API người thuê.
- Không tạo hợp đồng cho người thuê bị vô hiệu hóa.
- Không cho phép thay đổi các trường quan hệ bị khóa.

## 15. MongoDB Transaction

Transaction được sử dụng để đảm bảo
tính nhất quán giữa hợp đồng và trạng thái phòng.

Các thao tác liên quan được thực hiện
trong cùng một MongoDB session.

Nếu transaction thành công:

- Hợp đồng được lưu.
- Trạng thái phòng được cập nhật.

Nếu transaction thất bại:

- Các thay đổi thuộc transaction được rollback.
- Không lưu hợp đồng chưa hoàn thành.

## 16. Concurrency Control

Hai yêu cầu tạo hợp đồng có thể được gửi
đồng thời cho cùng một phòng.

Kết quả mong đợi:

- Một yêu cầu trả về HTTP 201.
- Yêu cầu còn lại trả về HTTP 409.
- Chỉ tồn tại một hợp đồng chưa kết thúc.
- Trạng thái phòng là occupied.

Kịch bản này đã được kiểm thử tự động
bằng Promise.all và truy vấn MongoDB.

## 17. Transaction Rollback Testing

Bộ kiểm thử giả lập lỗi sau thao tác
ghi hợp đồng trong transaction.

Kết quả kiểm thử:

- API trả về HTTP 500.
- Hợp đồng không tồn tại sau rollback.
- Trạng thái phòng vẫn là available.

Thông báo Simulated contract insert failure
là lỗi giả lập có chủ đích trong bộ test.

## 18. HTTP Status Codes

| Status | Meaning |
|--------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Invalid request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

## 19. Frontend Features

### Tenant Management

- Danh sách người thuê.
- Thống kê tài khoản.
- Tìm kiếm theo tên, email và số điện thoại.
- Lọc theo trạng thái tài khoản.
- Xem chi tiết người thuê.
- Xem thông tin hợp đồng.

### Contract Management

- Danh sách hợp đồng.
- Thống kê theo trạng thái.
- Tìm kiếm hợp đồng.
- Lọc trạng thái.
- Tạo hợp đồng bằng modal.
- Xem chi tiết hợp đồng.
- Gia hạn hợp đồng.
- Chỉnh sửa hợp đồng.
- Xác nhận kết thúc hợp đồng.
- Xác nhận hợp đồng hết hạn.
- Hiển thị loading, error và success.
- Cập nhật danh sách sau thao tác.
- CSS hỗ trợ responsive.

## 20. Automated Testing

Testing tools:

- node:test
- node:assert/strict
- fetch
- Mongoose

Test files:

server/tests/auth.test.js
server/tests/tenant.test.js
server/tests/contract.test.js

### Test Case Summary

| Test Group | Cases |
|------------|------:|
| Authentication | 12 |
| Tenant Management | 15 |
| Contract Management | 25 |
| Contract Security | 13 |
| Transaction and Concurrency | 7 |
| Total | 72 |

Không tính các bài kiểm thử cha.

## 21. Verified Test Results

Recorded date: 26/11/2026

### Tenant Management API

- Tests: 16
- Pass: 16
- Fail: 0
- Skipped: 0

### Contract Management API

- Tests: 46
- Pass: 46
- Fail: 0
- Skipped: 0
- Duration: approximately 21.10 seconds

Authentication gồm 12 test case nghiệp vụ
và sẽ được chạy lại khi nghiệm thu tổng thể.

## 22. Running Automated Tests

Từ thư mục gốc dự án:

npm --prefix server run test:auth

npm --prefix server run test:tenant

npm --prefix server run test:contract

npm --prefix server test

Authentication và Tenant Management yêu cầu
Backend đang chạy và có dữ liệu seed phù hợp.

Tenant Management yêu cầu các biến môi trường
TEST_OWNER_B_EMAIL và TEST_OWNER_B_PASSWORD
để chạy đầy đủ kiểm thử cách ly Owner.

Không commit thông tin xác thực vào repository.

## 23. Isolated Test Database

Contract Management sử dụng database kiểm thử
có tên ngẫu nhiên với tiền tố:

boarding_house_test_

Bộ kiểm thử tự thực hiện:

1. Kết nối database kiểm thử.
2. Tạo dữ liệu thử nghiệm.
3. Khởi chạy Express trên cổng tạm thời.
4. Chạy toàn bộ test case.
5. Đóng HTTP server.
6. Dọn dẹp database kiểm thử.
7. Ngắt kết nối MongoDB.

Tài khoản database phải có quyền phù hợp
để tạo và dọn dẹp database kiểm thử.

## 24. Integration Requirements

Khi tích hợp với Module B và Module C:

- Giữ nguyên cấu trúc Database Models đã thống nhất.
- Đồng bộ API response format.
- Sử dụng chung authentication middleware.
- Sử dụng chung authorization middleware.
- Giữ đúng quan hệ giữa Building, Room và Contract.
- Kiểm tra xung đột route trong app.js.
- Kiểm tra xung đột route trong AppRoutes.jsx.
- Kiểm tra trạng thái phòng sau khi tạo hợp đồng.
- Kiểm tra dữ liệu hợp đồng trên Tenant Portal.
- Chạy lại toàn bộ automated tests.

## 25. Known Limitations

- Chưa triển khai tự động xác nhận hợp đồng hết hạn.
- Chưa nghiệm thu tích hợp đầy đủ Module B và C.
- Cần kiểm thử giao diện trên nhiều kích thước màn hình.
- Một số cú pháp Mongoose còn cảnh báo deprecated.
- Automated tests không thay thế toàn bộ manual testing.
- Kịch bản concurrency hiện tại không phải load testing.
- Kết quả bảo mật chỉ xác nhận các trường hợp đã test.

## 26. Git Workflow

Development branch:

feature/a-core

Integration branch:

develop

Stable branch:

main

Các thay đổi được commit theo từng chức năng.

Không commit trực tiếp lên main.

Không commit file .env hoặc thông tin bí mật.

Kiểm thử trước khi tích hợp các module.

## 27. Conclusion

Module A2 đã triển khai các chức năng chính
về quản lý người thuê và hợp đồng.

Các trường hợp kiểm thử API, phân quyền,
transaction, rollback và concurrency của A2
đã vượt qua bộ kiểm thử tự động hiện tại.

Bước tiếp theo là nghiệm thu tổng thể,
đồng bộ develop và tích hợp các module còn lại.
