# Tài liệu bàn giao Module B — Quản lý Dãy trọ, Phòng trọ & Thống kê Chủ trọ

## 1. Phạm vi chức năng đã hoàn thành
- **Quản lý Dãy trọ (`Building`):** CRUD đầy đủ (`/api/buildings`), tự động gắn `ownerId` từ JWT, đếm số phòng trực thuộc bằng MongoDB Aggregation và chặn xóa dãy trọ khi vẫn còn phòng (`409 Conflict`).
- **Quản lý Phòng trọ (`Room`):** Kiến trúc 3 lớp (`roomRoutes` → `roomController` → `roomService`), kiểm tra sở hữu bắc cầu qua `Building.ownerId`, bắt trùng mã phòng trong cùng dãy (`409 Conflict`), khóa trạng thái `occupied` theo hợp đồng, chặn xóa phòng đã phát sinh lịch sử (`Contract`, `Invoice`, `MeterReading`, `Maintenance`), lọc đa điều kiện (`buildingId`, `status`, `q`, `minPrice`, `maxPrice`, `sort`) và phân trang phía Server (`page`, `limit`).
- **Dashboard & Báo cáo doanh thu (`Dashboard` / `Reports`):** Tổng hợp chỉ số vận hành, tỷ lệ lấp đầy, doanh thu thực thu, công nợ chưa thu/quá hạn, hợp đồng sắp hết hạn trong 30 ngày và biểu đồ cột 12 tháng bằng MongoDB Aggregation (`/api/dashboard/owner`).
- **Frontend Chủ trọ:** Trang `/owner`, `/owner/buildings`, `/owner/rooms`, `/owner/rooms/:id`, `/owner/reports` cùng custom hook `useFetch` và các component tái sử dụng (`ConfirmDialog`, `Pagination`, `RevenueChart`).

## 2. Danh sách API đã triển khai

| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/buildings` | `owner` | Lấy danh sách dãy trọ của chủ trọ kèm `roomCount` |
| `GET` | `/api/buildings/:id` | `owner` | Lấy chi tiết 1 dãy trọ |
| `POST` | `/api/buildings` | `owner` | Tạo dãy trọ mới |
| `PUT` | `/api/buildings/:id` | `owner` | Cập nhật thông tin & đơn giá điện/nước của dãy trọ |
| `DELETE` | `/api/buildings/:id` | `owner` | Xóa dãy trọ (trả về `409` nếu còn phòng) |
| `GET` | `/api/rooms` | `owner` | Danh sách phòng có lọc (`buildingId`, `status`, `q`, `minPrice`, `maxPrice`, `sort`) & phân trang (`page`, `limit`) |
| `GET` | `/api/rooms/:id` | `owner` | Chi tiết phòng kèm `hasActiveContract` |
| `POST` | `/api/rooms` | `owner` | Tạo phòng mới (chặn trùng `buildingId + roomNumber`) |
| `PUT` | `/api/rooms/:id` | `owner` | Cập nhật thông tin phòng |
| `DELETE` | `/api/rooms/:id` | `owner` | Xóa phòng (trả về `409` nếu đang thuê hoặc đã có dữ liệu liên quan) |
| `GET` | `/api/dashboard/owner` | `owner` | Thống kê tổng quan & doanh thu 12 tháng (`?year=&buildingId=`) |

## 3. Lưu ý tích hợp cho thành viên A và C
- Các file dùng chung chỉ được bổ sung route tối thiểu:
  - `server/src/app.js`: mount `/api/buildings`, `/api/rooms`, `/api/dashboard`.
  - `client/src/routes/AppRoutes.jsx`: gắn các route `/owner/buildings`, `/owner/rooms`, `/owner/rooms/:id`, `/owner/reports`.
- Khi thành viên A cập nhật thêm trường `serviceFee` vào `Building.js` hoặc `initialMeterReading` / `lastMeterReading` vào `Room.js`, các service của Module B đã có sẵn logic tương thích tự động.

## 4. Hướng dẫn nạp dữ liệu mẫu kiểm thử Module B
Chạy lệnh tại thư mục `server`:
```bash
node src/seed/seedModuleB.js