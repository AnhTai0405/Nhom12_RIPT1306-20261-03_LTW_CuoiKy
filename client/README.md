# Boarding House Management – Frontend

Frontend của hệ thống quản lý nhà trọ Nhóm 13.

## Công nghệ

- React 19
- Vite 8
- React Router 7
- Redux Toolkit
- Axios
- jsPDF
- CSS
- Oxlint

## Cài đặt

    npm ci

Tạo file .env từ .env.example nếu chưa có:

    Copy-Item .env.example .env

Cấu hình API:

    VITE_API_URL=http://localhost:5000/api

## Khởi động

    npm run dev

Website development:

    http://localhost:5173

## Kiểm tra mã nguồn

    npm run lint

## Build production

    npm run build

Thư mục build: dist.

## Chạy thử production build

    npm run preview

## Chức năng

- Guest Portal.
- Owner Dashboard.
- Tenant Portal.
- Authentication và Protected Routes.
- Quản lý nhà trọ, hợp đồng, điện nước và hóa đơn.
- Xuất hóa đơn PDF.
- Quản lý yêu cầu sửa chữa.
- Quản lý liên hệ khách hàng.
- Light Mode và Dark Mode.

Không commit node_modules, dist hoặc file .env.

Xem README tại thư mục gốc để biết hướng dẫn đầy đủ.