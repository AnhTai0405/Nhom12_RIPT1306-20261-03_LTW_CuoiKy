# Changelog

Boarding House Management – Nhóm 12.

## [1.0.0] - Unreleased

### Added

- Xác thực JWT và phân quyền Owner, Tenant.
- Quản lý dãy trọ và phòng trọ.
- Quản lý người thuê và hợp đồng.
- Quản lý chỉ số điện nước.
- Nhập chỉ số điện nước hàng loạt.
- Quản lý hóa đơn và xác nhận thanh toán.
- Xuất hóa đơn PDF hỗ trợ tiếng Việt.
- Dashboard, doanh thu và công nợ.
- Giao diện Guest và Tenant Portal.
- Quản lý yêu cầu sửa chữa.
- Quản lý liên hệ và yêu cầu thuê phòng.
- Tạo hợp đồng từ yêu cầu thuê.
- Upload hình ảnh qua Cloudinary.
- Responsive Design và Dark Mode.
- Triển khai Frontend trên Vercel.
- Triển khai Backend trên Render.
- Script seedDemo.js với 82 bản ghi demo.
- Tài liệu kiến trúc, ERD và báo cáo kiểm thử.

### Changed

- Tích hợp Module A, B và C.
- Mở rộng Contact để hỗ trợ yêu cầu thuê phòng.
- Chuẩn hóa README và hướng dẫn triển khai.
- Tách database demo, test và production.

### Fixed

- Khắc phục lỗi trong quá trình tích hợp.
- Sửa lỗi tạo nhiều document trong transaction
  bằng ordered: true của Mongoose.

### Security

- JWT Authentication.
- Password hashing bằng bcryptjs.
- Role-based authorization.
- Resource ownership validation.
- Schema validation.
- Helmet, CORS và rate limiting.
- Partial Unique Index chống trùng yêu cầu thuê đang mở.
- Quản lý thông tin xác thực bằng biến môi trường.

### Testing

- Backend Regression: 164 PASS, 0 FAIL, 0 SKIP.
- Module C Smoke Test: 56 PASS, 0 FAIL, 1 SKIP.
- Frontend Lint: 0 errors, 6 warnings.
- Frontend Build: thành công.
- Demo Seed: 82 bản ghi thuộc 8 collection.
- Manual Testing: nhóm đã nghiệm thu.

### Known Limitations

- Frontend còn 6 lint warnings.
- Còn cảnh báo kích thước JavaScript bundle.
- Một test Module C bị SKIP.
- Chưa có Code Coverage chính thức.
- Chưa có Load Testing chính thức.
- Chưa có kiểm toán bảo mật toàn diện.
- Render Free có thể phát sinh cold start.

### Future Development

- Thanh toán trực tuyến.
- Thông báo hóa đơn qua email.
- Nhắc lịch gia hạn hợp đồng.
- Mở rộng báo cáo tài chính.
- Tối ưu hiệu năng.
- Mở rộng kiểm thử tự động.
- Bổ sung CI/CD và giám sát hệ thống.
