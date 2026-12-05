# Tài liệu bàn giao Module C – Public, Contact, Tenant Portal, Maintenance, Upload và Theme

- **Dự án:** Hệ thống quản lý nhà trọ (Đề 4 – Đồ án cuối kỳ Lập trình Web, PTIT)
- **Nhóm:** Nhóm 12 | **Repository:** `Nhom12_RIPT1306-20261-03_LTW_CuoiKy`
- **Nhánh phát triển:** `feature/c-tenant`
- **Tỷ trọng phụ trách dự kiến:** 30% (Public Portal, Contact, Tenant Portal, Maintenance, Upload ảnh, ThemeContext, Xuất PDF hóa đơn)

---

## C01–C03 – Public Portal Full-stack (Danh sách phòng, Bộ lọc Debounce, Chi tiết phòng)

- **Việc thực hiện:**
  - Xây dựng API công khai `GET /api/public/rooms` và `GET /api/public/rooms/:id` chỉ trả về các phòng ở trạng thái `available` thuộc các dãy trọ đang hoạt động, loại bỏ toàn bộ trường nhạy cảm (thông tin người thuê, hợp đồng, hóa đơn, chỉ số công tơ).
  - Triển khai tìm kiếm và lọc phía server theo từ khóa (`q`), khoảng giá (`minPrice`, `maxPrice`), khoảng diện tích (`minArea`, `maxArea`) kết hợp phân trang (`page`, `limit`).
  - Xây dựng giao diện `Home`, `RoomCard`, `PublicRoomFilters`, `PublicRoomDetail`, `RoomGallery` responsive trên desktop/mobile; tích hợp custom hook `useDebounce` (300–500ms) và `useParams`.
- **Commit hash / link PR:** `[Điền commit hash thật, ví dụ: 8e40a6c / PR vào develop]`
- **File / API / component:**
  - Backend: `server/src/controllers/publicController.js`, `server/src/routes/publicRoutes.js`, `server/src/services/publicService.js`
  - Frontend: `client/src/pages/guest/Home.jsx`, `client/src/pages/guest/PublicRoomDetail.jsx`, `client/src/api/publicApi.js`, `client/src/hooks/useDebounce.js`, `client/src/components/public/*`
- **Test:**
  - *Đầu vào:* Gọi `GET /api/public/rooms?page=1&limit=9` và nhập từ khóa/khoảng giá trên trang chủ; truy cập chi tiết phòng.
  - *Kết quả mong đợi:* Chỉ hiển thị phòng trống, response không chứa thông tin mật, phân trang đúng tổng số trang, bộ lọc chỉ gọi API sau khi ngừng gõ.
  - *Kết quả thực tế:* `[Ghi PASS sau khi kiểm tra cùng server cổng 5000]`
- **Lỗi đã gặp và cách sửa:**
  - *Lỗi:* Đăng ký route `app.use('/api/public', ...)` đặt sau middleware xử lý `404` trong `server/src/app.js` khiến API công khai trả về 404; ngoài ra xuất hiện thư mục lồng dư `Nhom13_LTW_CuoiKy/` khi commit.
  - *Cách sửa:* Chuyển khai báo `/api/public` lên trước handler `404` trong `app.js` và xóa thư mục lồng dư trước khi push.
- **Kiến thức giải thích khi bảo vệ:**
  - Nguyên lý hoạt động của `useDebounce` dùng `useState` + `useEffect` và hàm `cleanup` (`clearTimeout`) để hủy timer cũ khi người dùng gõ liên tiếp, tránh spam request.
  - Cơ chế lọc dữ liệu công khai bằng projection/select của Mongoose để bảo mật thông tin nội bộ.
- **Hạn chế hoặc việc chưa hoàn thành:** Phụ thuộc đồng bộ schema dãy trọ đang hoạt động từ module B.

---

## C04–C05 – Contact Full-stack (Gửi liên hệ thuê phòng & Quản lý liên hệ của Chủ trọ)

- **Việc thực hiện:**
  - Xây dựng API `POST /api/contacts` (public) cho khách gửi yêu cầu liên hệ từ trang chi tiết phòng; server tự suy ra `ownerId` từ `Room -> Building`, kiểm tra dữ liệu đầu vào và giới hạn độ dài.
  - Xây dựng API cho chủ trọ (`GET /api/contacts`, `PATCH /api/contacts/:id/status`, `DELETE /api/contacts/:id`) có kiểm tra ownership (chỉ chủ sở hữu dãy trọ mới xem/cập nhật trạng thái `new -> contacted -> closed` hoặc xóa được).
  - Xây dựng giao diện `ContactForm` (controlled form, validation) tại trang chi tiết phòng và trang quản lý `OwnerContacts` (`/owner/contacts`).
- **Commit hash / link PR:** `[Điền commit hash thật]`
- **File / API / component:**
  - Backend: `server/src/controllers/contactController.js`, `server/src/routes/contactRoutes.js`, `server/src/services/contactService.js`, `server/src/models/Contact.js`
  - Frontend: `client/src/pages/owner/OwnerContacts.jsx`, `client/src/api/contactApi.js`, `client/src/components/public/ContactForm.jsx`
- **Test:**
  - *Đầu vào:* Gửi form liên hệ hợp lệ; gửi thiếu họ tên/SĐT sai định dạng; dùng tài khoản Owner B truy cập/sửa liên hệ thuộc Owner A.
  - *Kết quả mong đợi:* Form hợp lệ lưu DB với `status: 'new'`; input sai trả về `400`; Owner khác bị từ chối (`403`/`404`).
  - *Kết quả thực tế:* `[Ghi PASS/FAIL thực tế]`
- **Lỗi đã gặp và cách sửa:**
  - *Lỗi:* Xung đột route khi merge `AppRoutes.jsx` giữa nhánh cá nhân và `feature/a-core`.
  - *Cách sửa:* Hợp nhất lại cây định tuyến và giữ đúng route `/owner/contacts` trỏ về `OwnerContacts`.
- **Kiến thức giải thích khi bảo vệ:**
  - Không tin `ownerId` gửi từ client mà truy vấn ngược từ `roomId` sang `Building` ở server để chống giả mạo chủ sở hữu.
  - Kiểm tra quyền sở hữu tài nguyên (resource ownership) trước khi cho phép `PATCH`/`DELETE`.
- **Hạn chế hoặc việc chưa hoàn thành:** Rate limit mức cơ bản theo IP/request.

---

## C06–C08 – Tenant Portal & Tích hợp Hóa đơn người thuê

- **Việc thực hiện:**
  - Xây dựng các API thuộc quyền người thuê: `GET /api/tenant/room`, `GET /api/tenant/contract`, `GET /api/dashboard/tenant`, `GET/PUT /api/tenant/profile` (whitelist các trường được phép sửa, chặn sửa `role`, `passwordHash`, `isActive`).
  - Xây dựng giao diện `TenantDashboard`, `TenantRoom`, `TenantContract`, `TenantProfile`, `TenantInvoices`, `TenantInvoiceDetail` dùng `TenantLayout`, `ProtectedRoute`, custom hook `useTenantResource` và các component dùng chung (`PageState`, `DetailList`, `StatCard`, `InvoiceStatusBadge`).
  - Tích hợp 2 API hóa đơn của thành viên A (`GET /api/tenant/invoices`, `GET /api/tenant/invoices/:id`) hiển thị đầy đủ chỉ số điện/nước cũ – mới, đơn giá snapshot và trạng thái thanh toán.
- **Commit hash / link PR:** `[Điền commit hash thật]`
- **File / API / component:**
  - Backend: `server/src/controllers/tenantController.js`, `server/src/routes/tenantRoutes.js`
  - Frontend: `client/src/pages/tenant/{TenantDashboard,TenantRoom,TenantContract,TenantInvoices,TenantInvoiceDetail,TenantProfile}.jsx`, `client/src/api/tenantApi.js` (hoặc `tenantPortalApi.js`), `client/src/hooks/useTenantResource.js`, `client/src/utils/invoice.js`
- **Test:**
  - *Đầu vào:* Đăng nhập tài khoản `tenant` xem phòng, hợp đồng, hồ sơ, danh sách và chi tiết hóa đơn; thử truy cập ID hóa đơn của người thuê khác.
  - *Kết quả mong đợi:* Hiển thị đúng dữ liệu của người đang đăng nhập; hóa đơn người khác bị chặn `403`.
  - *Kết quả thực tế:* `[Ghi PASS/FAIL thực tế]`
- **Lỗi đã gặp và cách sửa:**
  - *Lỗi:* Thiếu module `./PageState` trong `TenantContract.jsx`, thiếu named export `getTenantInvoices` trong `tenantApi.js`, khai báo trùng `getTenantInvoiceById` trong `TenantInvoiceDetail.jsx`, và lặp route `Placeholder` khi merge `AppRoutes.jsx` / `tenantRoutes.js`.
  - *Cách sửa:* Bổ sung component `PageState`, đồng bộ tên hàm API giữa `tenantApi.js` và `tenantPortalApi.js`, xóa dòng import trùng và dọn các route `Placeholder` dư thừa.
- **Kiến thức giải thích khi bảo vệ:**
  - Luồng xác thực JWT (`protect` -> giải mã `req.user.id` -> `authorize('tenant')`) đảm bảo người thuê chỉ truy vấn được dữ liệu gắn với chính mình.
  - Whitelist trường cập nhật ở `PUT /tenant/profile` để phòng tránh lỗ hổng Mass Assignment.
- **Hạn chế hoặc việc chưa hoàn thành:** Đang tiếp tục đồng bộ cuối cùng với `feature/a-core` sau khi xử lý merge conflict.

---

## C09–C11 – Maintenance Workflow & Upload ảnh Multer + Cloudinary

- **Việc thực hiện:**
  - Xây dựng luồng nghiệp vụ yêu cầu sửa chữa: `POST /api/maintenance`, `GET /api/tenant/maintenance`, `DELETE /api/maintenance/:id` (cho tenant) và `GET /api/maintenance`, `PATCH /api/maintenance/:id/status` (cho owner).
  - Ràng buộc workflow trạng thái chặt chẽ `pending -> processing -> completed` (không cho nhảy cóc `pending -> completed`, lưu `completedAt` khi hoàn tất; tenant chỉ được hủy khi còn `pending`).
  - Xây dựng middleware upload ảnh thực tế bằng Multer + Cloudinary (`uploadMiddleware.js`), giới hạn tối đa 3 ảnh/yêu cầu, 5MB/ảnh, kiểm tra định dạng JPEG/PNG/WebP, dọn ảnh trên Cloudinary nếu lưu DB lỗi.
  - Xây dựng giao diện `TenantMaintenance`, `OwnerRepairs`, `ImageUploader` (preview bằng `URL.createObjectURL`, giải phóng bộ nhớ bằng `URL.revokeObjectURL` khi xóa ảnh hoặc unmount, gửi `FormData`).
- **Commit hash / link PR:** `[Điền commit hash thật]`
- **File / API / component:**
  - Backend: `server/src/controllers/maintenanceController.js`, `server/src/routes/maintenanceRoutes.js`, `server/src/services/maintenanceService.js`, `server/src/middlewares/uploadMiddleware.js`, `server/src/models/Maintenance.js`
  - Frontend: `client/src/pages/tenant/TenantMaintenance.jsx`, `client/src/pages/owner/OwnerRepairs.jsx`, `client/src/api/maintenanceApi.js`, `client/src/components/maintenance/*`
- **Test:**
  - *Đầu vào:* Tenant gửi yêu cầu kèm 1–3 ảnh hợp lệ; thử tải file sai định dạng hoặc vượt quá 5MB; Owner chuyển trạng thái `pending -> processing -> completed`; thử nhảy trạng thái `pending -> completed` hoặc Tenant hủy yêu cầu đang `processing`.
  - *Kết quả mong đợi:* Ảnh hợp lệ lưu URL Cloudinary thành công; file lỗi bị từ chối (`400`/`413`/`415`); chuyển sai luồng hoặc hủy sau tiếp nhận bị từ chối.
  - *Kết quả thực tế:* `[Ghi PASS/FAIL thực tế]`
- **Lỗi đã gặp và cách sửa:**
  - *Lỗi:* Thiếu một số thành phần phụ trợ hiển thị ảnh/trạng thái sửa chữa trong quá trình hoàn thiện C5.
  - *Cách sửa:* Bổ sung đầy đủ các component hiển thị (`MaintenanceForm`, `MaintenanceStatusBadge`, `RequestImages`, `RepairItem`) và kiểm tra luồng `FormData`.
- **Kiến thức giải thích khi bảo vệ:**
  - Vì sao không đặt thủ công header `Content-Type: application/json` khi gửi `FormData` bằng Axios (để trình duyệt tự sinh `multipart/form-data; boundary=...`).
  - Cơ chế tránh rò rỉ bộ nhớ (memory leak) khi dùng `URL.createObjectURL` kết hợp `URL.revokeObjectURL` trong `useEffect` cleanup.
  - State machine kiểm soát chuyển trạng thái hợp lệ ở tầng service/controller.
- **Hạn chế hoặc việc chưa hoàn thành:** Tối ưu thêm nén ảnh phía client trước khi tải lên nếu mạng chậm.

---

## C12 – ThemeContext (Chế độ Sáng / Tối dùng Context API)

- **Việc thực hiện:**
  - Tạo `ThemeContext` và `ThemeProvider` quản lý trạng thái `light` / `dark`, hàm `toggleTheme`, lưu lựa chọn vào `localStorage` và cập nhật thuộc tính `data-theme` trên thẻ `<html>`.
  - Tạo nút chuyển giao diện `ThemeToggle` và bộ biến CSS (`theme.css`), tích hợp vào `main.jsx`, `GuestLayout`, `OwnerLayout`, `TenantLayout` và chèn script khởi tạo sớm trong `client/index.html` để tránh nháy màn hình sáng khi tải lại trang.
- **Commit hash / link PR:** `[Điền commit hash thật]`
- **File / API / component:**
  - `client/src/context/ThemeContext.jsx`, `client/src/components/common/ThemeToggle.jsx`, `client/src/styles/theme.css`, `client/src/main.jsx`, `client/index.html`, `client/src/layouts/{GuestLayout,OwnerLayout,TenantLayout}.jsx`
- **Test:**
  - *Đầu vào:* Bấm nút chuyển Light/Dark ở trang khách, trang chủ trọ, trang người thuê; nhấn F5 tải lại trang.
  - *Kết quả mong đợi:* Toàn bộ giao diện đổi bảng màu đồng bộ và giữ nguyên theme đã chọn sau khi tải lại trang mà không bị chớp trắng.
  - *Kết quả thực tế:* `[Ghi PASS/FAIL thực tế]`
- **Lỗi đã gặp và cách sửa:**
  - *Lỗi:* Một số rule CSS cũ dùng màu nền cứng (`background: white` / `#ffffff`) đè lên biến theme tối.
  - *Cách sửa:* Rà soát các tệp CSS trong `client/src/styles/` và chuyển sang dùng biến CSS theo `[data-theme]`.
- **Kiến thức giải thích khi bảo vệ:**
  - Sự khác biệt giữa **Context API** (phù hợp cho state UI toàn cục ít thay đổi tần suất cao như Theme) và **Redux Toolkit** (phù hợp cho state nghiệp vụ phức tạp như Auth, bảng điện nước).
- **Hạn chế hoặc việc chưa hoàn thành:** Đã tích hợp đầy đủ trên cả 3 layout.

---

## C14 – Xuất hóa đơn ra tệp PDF (Tính năng nâng cao)

- **Việc thực hiện:**
  - Xây dựng tiện ích tạo hóa đơn PDF (`invoicePdf.js`) và nút tải `DownloadInvoicePdfButton` tích hợp vào trang `TenantInvoiceDetail`.
  - Xuất dữ liệu trực tiếp từ snapshot hóa đơn (mã hóa đơn, tên người thuê, số phòng, kỳ tháng/năm, tiền thuê, chỉ số điện/nước cũ – mới, đơn giá, phí dịch vụ, tổng tiền, ngày phát hành, trạng thái) kèm font tiếng Việt `NotoSans`.
- **Commit hash / link PR:** `[Điền commit hash thật]`
- **File / API / component:**
  - `client/src/utils/invoicePdf.js`, `client/src/components/tenant/DownloadInvoicePdfButton.jsx`, `client/src/pages/tenant/TenantInvoiceDetail.jsx`, `client/src/assets/fonts/NotoSans-{Regular,Bold}.ttf`
- **Test:**
  - *Đầu vào:* Mở chi tiết một hóa đơn của người thuê và bấm nút tải PDF.
  - *Kết quả mong đợi:* Tải về file PDF hiển thị đầy đủ tiếng Việt có dấu, khớp hoàn toàn số liệu snapshot từ API.
  - *Kết quả thực tế:* `[Ghi PASS sau khi bổ sung đủ 2 file font NotoSans-Regular.ttf và NotoSans-Bold.ttf]`
- **Lỗi đã gặp và cách sửa:**
  - *Lỗi:* Vite báo `Failed to resolve import "../assets/fonts/NotoSans-Regular.ttf?url"` do thư mục `assets/fonts` chưa có đủ 2 tệp font `.ttf`.
  - *Cách sửa:* Bổ sung đúng 2 tệp `NotoSans-Regular.ttf` và `NotoSans-Bold.ttf` vào `client/src/assets/fonts/`.
- **Kiến thức giải thích khi bảo vệ:**
  - Lý do xuất PDF phải lấy số liệu **snapshot** lưu tại thời điểm phát hành hóa đơn thay vì nhân lại theo đơn giá điện/nước hiện tại của phòng (để đảm bảo tính toàn vẹn lịch sử khi chủ trọ thay đổi giá về sau).
- **Hạn chế hoặc việc chưa hoàn thành:** Chỉ áp dụng cho hóa đơn người thuê có quyền truy cập.