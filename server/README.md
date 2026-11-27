# Boarding House Management – Backend

REST API của hệ thống quản lý nhà trọ Nhóm 13.

## Công nghệ

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT
- bcryptjs
- Cloudinary
- Multer
- Helmet
- Express Validator
- Express Rate Limit

## Cài đặt

    npm ci

Tạo file cấu hình nếu chưa có:

    Copy-Item .env.example .env

Cấu hình MongoDB, JWT, CLIENT_URL và Cloudinary trong file .env.

## Khởi động Development

    npm run dev

## Khởi động Production

    npm start

## Health Check

    GET http://localhost:5000/api/health

## Kiến trúc

    Routes
      → Middlewares
      → Controllers
      → Services
      → Models
      → MongoDB

## Kiểm thử

    npm test

Kiểm thử riêng từng module:

    npm run test:auth
    npm run test:tenant
    npm run test:contract
    npm run test:meter
    npm run test:invoice

Smoke Test module C:

    powershell -NoProfile -ExecutionPolicy Bypass -File "tests/c-module-smoke.ps1" -WithCloudinary

Các bộ kiểm thử cần database và tài khoản development được cấu hình phù hợp.

## Bảo mật

- Xác thực JWT.
- Băm mật khẩu bằng bcryptjs.
- Phân quyền Owner và Tenant.
- Kiểm tra quyền sở hữu dữ liệu.
- Kiểm tra dữ liệu đầu vào.
- Kiểm tra định dạng và dung lượng ảnh.
- Không đưa file .env hoặc khóa bí mật lên GitHub.

## Tài liệu

Xem README tại thư mục gốc và các tài liệu trong thư mục docs.