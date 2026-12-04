
# Authentication & Authorization

## 1. Tổng quan

Module xác thực và phân quyền của hệ thống
Boarding House Management - Nhóm 12.

Công nghệ sử dụng:

- JSON Web Token (JWT)
- bcryptjs
- Express Middleware
- Redux Toolkit
- Axios Interceptor
- React Router
- MongoDB và Mongoose

## 2. Vai trò người dùng

| Role | Quyền truy cập |
|---|---|
| owner | Quản lý nhà trọ |
| tenant | Sử dụng chức năng người thuê |
| guest | Trang chủ, đăng nhập, đăng ký |

Người dùng tự đăng ký được cấp role tenant.
Quyền owner phải được cấp bởi hệ thống.

## 3. Authentication API

| Method | Endpoint | Authentication |
|---|---|---|
| POST | /api/auth/register | No |
| POST | /api/auth/login | No |
| GET | /api/auth/me | Yes |
| GET | /api/auth/owner-test | Owner |

Các API yêu cầu xác thực sử dụng header:

Authorization: Bearer TOKEN

## 4. HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Thành công |
| 201 | Tạo tài khoản thành công |
| 400 | Dữ liệu không hợp lệ |
| 401 | Chưa xác thực hoặc JWT không hợp lệ |
| 403 | Không có quyền truy cập |
| 409 | Email đã tồn tại |
| 429 | Vượt giới hạn yêu cầu |
| 500 | Lỗi hệ thống |

## 5. Frontend Routes

| Route | Description |
|---|---|
| / | Trang chủ |
| /login | Đăng nhập |
| /register | Đăng ký |
| /owner | Dashboard chủ trọ |
| /tenant | Dashboard người thuê |
| /403 | Không có quyền truy cập |
| * | Không tìm thấy trang |

## 6. Session Management

- JWT được lưu trong LocalStorage.
- Axios tự động gửi JWT trong Authorization header.
- Redux Toolkit quản lý trạng thái xác thực.
- App.jsx gọi getMe khi khởi động ứng dụng.
- ProtectedRoute kiểm tra tài khoản và role.
- Logout xóa thông tin tài khoản và JWT.
- JWT hết hạn hoặc không hợp lệ sẽ bị từ chối.

## 7. Security

- Mật khẩu được hash bằng bcrypt với 12 salt rounds.
- JWT sử dụng thuật toán HS256.
- JWT secret được cấu hình bằng biến môi trường.
- API kiểm tra dữ liệu đầu vào.
- Authentication API có rate limiting.
- Backend kiểm tra quyền truy cập.
- Không trả mật khẩu trong dữ liệu người dùng.
- Không commit file .env lên GitHub.

LocalStorage có rủi ro khi ứng dụng tồn tại lỗ hổng XSS.
Tài khoản seed chỉ sử dụng cho môi trường phát triển.

## 8. Development Test Accounts

Chạy lệnh trong thư mục server:

    node src/seed/seedUsers.js

Thông tin tài khoản test được quản lý trong seedUsers.js.

Không sử dụng tài khoản test trên production.

## 9. Automated Testing

Yêu cầu:

- Node.js 18 trở lên.
- Backend đang chạy tại port 5000.
- Database phát triển đã được seed tài khoản test.

Chạy từ thư mục gốc dự án:

    node --test server/tests/auth.test.js

Các trường hợp kiểm thử:

- TC01: Health check
- TC02: Owner login
- TC03: Tenant login
- TC04: Incorrect password
- TC05: Missing login information
- TC06: Access without token
- TC07: Invalid token
- TC08: Get Owner profile
- TC09: Owner authorization
- TC10: Tenant forbidden access
- TC11: Duplicate email registration
- TC12: Invalid registration

Tiêu chí nghiệm thu:

Tất cả trường hợp kiểm thử phải PASS.

## 10. Manual Testing

- Đăng ký tài khoản người thuê.
- Đăng nhập Owner và Tenant.
- Đăng xuất.
- Khôi phục phiên đăng nhập khi F5.
- Truy cập trang không đúng quyền.
- Kiểm tra giao diện 403 và 404.
- Kiểm tra responsive Login và Register.
- Kiểm tra hiện và ẩn mật khẩu.

## 11. Integration Rules

- Sử dụng authMiddleware để xác thực API.
- Sử dụng roleMiddleware để kiểm tra quyền.
- Sử dụng axiosClient để gọi API từ Frontend.
- Không tự ý thay đổi cấu trúc User Model.
- Không thay đổi API Contract khi chưa thống nhất.
- Phát triển trên nhánh Git được phân công.
- Tích hợp thông qua Pull Request vào develop.
