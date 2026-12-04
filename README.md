
# Boarding House Management - Nhóm 12


## 1. Giới thiệu

Hệ thống quản lý nhà trọ hỗ trợ chủ trọ và người thuê
quản lý phòng, hợp đồng, điện nước, hóa đơn và sửa chữa.

Đồ án cuối kỳ môn Lập trình Web.

## 2. Công nghệ sử dụng

### Frontend
- React
- Vite
- React Router
- Redux Toolkit
- Axios
- CSS

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT Authentication
- bcrypt
- Helmet

## 3. Cấu trúc dự án

    Nhom13_LTW_CuoiKy/
    ├── client/
    │   └── src/
    │       ├── api/
    │       ├── components/
    │       ├── layouts/
    │       ├── pages/
    │       ├── routes/
    │       ├── store/
    │       └── styles/
    ├── server/
    │   └── src/
    │       ├── config/
    │       ├── controllers/
    │       ├── middlewares/
    │       ├── models/
    │       ├── routes/
    │       ├── services/
    │       └── utils/
    ├── docs/
    │   └── API_CONTRACT.md
    └── README.md

## 4. Yêu cầu môi trường

- Node.js 22.12+ hoặc phiên bản tương thích
- npm
- Git
- MongoDB Atlas
- Visual Studio Code

## 5. Cài đặt Backend

Mở terminal tại thư mục gốc:

    cd server
    npm ci
    Copy-Item .env.example .env

Điền thông tin MongoDB và JWT_SECRET vào file .env.

Tạo JWT_SECRET bằng lệnh:

    node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

Khởi động Backend:

    npm run dev

Backend URL:

    http://localhost:5000

Health check:

    http://localhost:5000/api/health

## 6. Cài đặt Frontend

Mở terminal mới tại thư mục gốc:

    cd client
    npm ci
    Copy-Item .env.example .env
    npm run dev

Frontend URL:

    http://localhost:5173

## 7. Chức năng hệ thống

### Chủ trọ

- Dashboard
- Quản lý dãy trọ
- Quản lý phòng trọ
- Quản lý người thuê
- Quản lý hợp đồng
- Quản lý điện nước
- Quản lý hóa đơn
- Quản lý yêu cầu sửa chữa

### Người thuê

- Dashboard
- Xem thông tin phòng
- Xem hợp đồng
- Xem hóa đơn
- Gửi yêu cầu sửa chữa
- Quản lý thông tin cá nhân

## 8. Git Workflow

Không lập trình trực tiếp trên main.

Mỗi thành viên sử dụng branch riêng.

Trước khi bắt đầu công việc:

    git fetch origin
    git switch develop
    git pull origin develop

Tạo branch chức năng:

    git switch -c feature/ten-chuc-nang

Sau khi hoàn thành:

    git add .
    git commit -m "feat: describe feature"
    git push -u origin feature/ten-chuc-nang

Tạo Pull Request vào develop.

Trưởng nhóm kiểm tra trước khi merge.

## 9. Commit Convention

- feat: thêm chức năng
- fix: sửa lỗi
- docs: cập nhật tài liệu
- style: chỉnh giao diện hoặc định dạng
- refactor: cải thiện cấu trúc code
- test: bổ sung kiểm thử
- chore: cấu hình dự án

## 10. API Documentation

Xem tài liệu:

docs/API_CONTRACT.md

## 11. Security

- Không commit file .env.
- Không commit node_modules.
- Không công khai mật khẩu hoặc JWT_SECRET.
- Kiểm tra quyền truy cập tại Backend.
- Kiểm tra dữ liệu trước khi lưu.
- Không trả password trong API response.

## 12. Project Status

Đã xây dựng:

- Project structure
- MongoDB connection
- Authentication
- JWT authorization
- Role-based access control
- Redux store
- Axios configuration
- Protected routes
- Owner and Tenant layouts
- Database models
- API contract

Các chức năng nghiệp vụ đang được phát triển.
