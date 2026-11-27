# Boarding House Management – Nhóm 13

## 1. Giới thiệu

Boarding House Management là hệ thống quản lý nhà trọ trực tuyến, hỗ trợ chủ trọ quản lý hoạt động kinh doanh và người thuê theo dõi thông tin thuê trọ, hợp đồng, điện nước, hóa đơn và yêu cầu sửa chữa.

Đồ án cuối kỳ môn Lập trình Web – Học viện Công nghệ Bưu chính Viễn thông (PTIT).

## 2. Chức năng hệ thống

### Khách truy cập (Guest)

- Xem danh sách phòng trọ còn trống.
- Tìm kiếm phòng theo mã phòng hoặc mô tả.
- Lọc theo giá thuê và diện tích.
- Phân trang danh sách phòng.
- Xem chi tiết thông tin và hình ảnh phòng.
- Gửi thông tin liên hệ cho chủ trọ.
- Đăng ký và đăng nhập tài khoản.

### Chủ trọ (Owner)

- Dashboard tổng quan hoạt động kinh doanh.
- Quản lý dãy trọ.
- Quản lý phòng trọ.
- Quản lý người thuê.
- Quản lý hợp đồng, gia hạn và chấm dứt hợp đồng.
- Quản lý chỉ số điện nước theo tháng.
- Nhập chỉ số điện nước hàng loạt.
- Tạo hóa đơn và tự động tính các khoản phí.
- Xác nhận thanh toán hóa đơn.
- In hóa đơn.
- Quản lý yêu cầu sửa chữa.
- Theo dõi và xử lý liên hệ từ khách hàng.
- Thống kê doanh thu, công nợ và tỷ lệ lấp đầy.
- Biểu đồ doanh thu 12 tháng.
- Lọc báo cáo theo năm và dãy trọ.

### Người thuê (Tenant)

- Dashboard cá nhân.
- Xem thông tin phòng đang thuê.
- Xem thông tin hợp đồng.
- Xem danh sách và chi tiết hóa đơn.
- Theo dõi trạng thái thanh toán.
- Tải hóa đơn PDF hỗ trợ tiếng Việt.
- Gửi yêu cầu sửa chữa kèm hình ảnh.
- Theo dõi trạng thái xử lý yêu cầu.
- Hủy yêu cầu sửa chữa đang chờ xử lý.
- Xem và cập nhật thông tin cá nhân.

### Chức năng chung

- Xác thực bằng JWT.
- Phân quyền Owner, Tenant và Guest.
- Kiểm tra dữ liệu đầu vào.
- Light Mode và Dark Mode.
- Lưu lựa chọn giao diện.
- Giao diện thích ứng với kích thước màn hình.
- Xử lý trạng thái loading, error và empty.

## 3. Công nghệ sử dụng

### Frontend

| Công nghệ | Mục đích |
|---|---|
| React 19 | Xây dựng giao diện |
| Vite 8 | Development server và build |
| React Router 7 | Điều hướng và bảo vệ route |
| Redux Toolkit | Quản lý trạng thái |
| Axios | Giao tiếp REST API |
| jsPDF | Xuất hóa đơn PDF |
| CSS | Thiết kế giao diện và Dark Mode |
| Oxlint | Kiểm tra chất lượng mã nguồn |

### Backend

| Công nghệ | Mục đích |
|---|---|
| Node.js | Môi trường thực thi |
| Express.js 5 | Xây dựng REST API |
| MongoDB Atlas | Cơ sở dữ liệu |
| Mongoose 9 | Quản lý schema và truy vấn |
| JSON Web Token | Xác thực người dùng |
| bcryptjs | Băm mật khẩu |
| Cloudinary | Lưu trữ hình ảnh |
| Multer | Tiếp nhận file upload |
| Helmet | Bảo mật HTTP headers |
| Express Validator | Kiểm tra dữ liệu |
| Express Rate Limit | Giới hạn tần suất request |
| Node Test Runner | Kiểm thử tự động |

## 4. Kiến trúc hệ thống

Hệ thống sử dụng kiến trúc Client–Server.

    React Client
         |
       Axios
         |
      REST API
         |
    Express Router
         |
     Middleware
         |
     Controller
         |
      Service
         |
    Mongoose Model
         |
     MongoDB Atlas

Cloudinary được sử dụng để lưu trữ hình ảnh cho các chức năng upload tương ứng.

## 5. Cấu trúc thư mục

    Nhom13_LTW_CuoiKy/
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

## 6. Yêu cầu môi trường

- Node.js 22.12+ hoặc phiên bản tương thích với các dependency.
- npm.
- Git.
- MongoDB Atlas hoặc MongoDB được cấu hình phù hợp.
- Cloudinary cho chức năng upload ảnh.
- PowerShell đối với bộ Smoke Test module C.

## 7. Hướng dẫn cài đặt

### 7.1. Clone repository

    git clone https://github.com/AnhTai0405/Nhom13_LTW_CuoiKy.git
    cd Nhom13_LTW_CuoiKy

Repository riêng tư yêu cầu tài khoản GitHub được cấp quyền truy cập.

### 7.2. Cài đặt thư viện

Chạy tại thư mục gốc:

    npm --prefix server ci
    npm --prefix client ci

### 7.3. Cấu hình Backend

Tạo file cấu hình từ file mẫu nếu chưa có:

    Copy-Item server/.env.example server/.env

Các biến môi trường:

| Biến | Mục đích |
|---|---|
| PORT | Cổng Backend |
| CLIENT_URL | Địa chỉ Frontend được phép kết nối |
| MONGODB_URI | Chuỗi kết nối MongoDB |
| NODE_ENV | Môi trường thực thi |
| JWT_SECRET | Khóa ký JWT |
| JWT_EXPIRES_IN | Thời hạn JWT |
| CLOUDINARY_CLOUD_NAME | Tên Cloudinary cloud |
| CLOUDINARY_API_KEY | API Key |
| CLOUDINARY_API_SECRET | API Secret |

Tạo JWT Secret:

    node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

Điền các giá trị hợp lệ vào server/.env.

Không sử dụng giá trị mẫu làm khóa