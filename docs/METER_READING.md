
# Meter Reading Management

## 1. Overview

Module A3 quản lý chỉ số điện nước hàng tháng
trong hệ thống Boarding House Management.

Module hỗ trợ nhập chỉ số từng phòng,
lưu hàng loạt, theo dõi mức tiêu thụ
và chuẩn bị dữ liệu cho module hóa đơn.

## 2. Technology Stack

- React
- Redux Toolkit
- Axios
- Node.js
- Express
- MongoDB Atlas
- Mongoose
- JWT Authentication
- Node.js Test Runner

## 3. Implemented Features

- Quản lý chỉ số điện nước theo tháng và năm.
- Hiển thị danh sách phòng thuộc quyền quản lý.
- Lọc theo dãy trọ.
- Tìm kiếm phòng trọ.
- Lọc trạng thái nhập chỉ số.
- Tự động gợi ý chỉ số từ kỳ trước.
- Tính lượng điện nước tiêu thụ.
- Tính chi phí dự kiến.
- Tạo và cập nhật chỉ số.
- Lưu chỉ số hàng loạt.
- Kiểm tra tính liên tục giữa các kỳ.
- Khóa dữ liệu đã lập hóa đơn.
- Transaction và concurrency control.
- Kiểm thử tự động.

## 4. Database Model

Model: MeterReading

Fields:

- roomId: ObjectId, reference Room.
- month: Number.
- year: Number.
- electricityOld: Number.
- electricityNew: Number.
- waterOld: Number.
- waterNew: Number.
- note: String.
- createdAt: Date.
- updatedAt: Date.

Unique compound index:

    { roomId: 1, month: 1, year: 1 }

Mỗi phòng chỉ có một bản ghi chỉ số
điện nước trong một tháng và năm.

## 5. API Endpoints

Base URL:

    /api/meter-readings

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | / | List meter readings |
| GET | /options | Room and reading options |
| GET | /:id | Reading detail |
| POST | / | Create reading |
| PUT | /:id | Update reading |
| POST | /bulk | Bulk save readings |

All endpoints require:

- Valid JWT.
- Owner role.
- Resource ownership validation.

## 6. Query Parameters

GET /meter-readings:

- month
- year
- buildingId
- roomId

GET /meter-readings/options:

- month
- year

## 7. Create Reading

Example request:

    {
      "roomId": "ROOM_ID",
      "month": 11,
      "year": 2026,
      "electricityOld": 100,
      "electricityNew": 250,
      "waterOld": 20,
      "waterNew": 32,
      "note": "Monthly reading"
    }

Expected HTTP status: 201.

## 8. Bulk Save

POST /api/meter-readings/bulk

Example request:

    {
      "month": 11,
      "year": 2026,
      "readings": [
        {
          "roomId": "ROOM_ID",
          "electricityOld": 100,
          "electricityNew": 250,
          "waterOld": 20,
          "waterNew": 32,
          "note": ""
        }
      ]
    }

Maximum: 200 rooms per request.

Existing readings are updated.
Missing readings are created.

All writes are processed in a transaction.

## 9. Business Rules

- Chỉ số không được âm.
- Chỉ số mới không nhỏ hơn chỉ số cũ.
- Tháng phải nằm trong khoảng 1 đến 12.
- Năm phải nằm trong khoảng 2000 đến 2100.
- Không được tạo trùng chỉ số cùng kỳ.
- Không được thay đổi roomId của bản ghi.
- Không được thay đổi tháng và năm khi update.
- Không được ghi dữ liệu phòng của Owner khác.
- Không được chỉnh sửa kỳ đã lập hóa đơn.

## 10. Reading Continuity

Chỉ số cũ của kỳ hiện tại phải bằng
chỉ số mới của kỳ gần nhất trước đó.

Chỉ số mới của kỳ hiện tại phải bằng
chỉ số cũ của kỳ tiếp theo nếu tồn tại.

Ví dụ:

| Period | Old | New |
| --- | --- | --- |
| October | 100 | 250 |
| November | 250 | 400 |
| December | 400 | 550 |

Quy tắc hiện tại giả định công tơ
không bị thay thế hoặc đặt lại chỉ số.

## 11. Usage Calculation

Electricity usage:

    electricityNew - electricityOld

Water usage:

    waterNew - waterOld

Estimated electricity fee:

    electricityUsage * electricityPrice

Estimated water fee:

    waterUsage * waterPrice

Estimated utility cost:

    electricityFee + waterFee

Chi phí trên giao diện chỉ là dự kiến.

Hóa đơn chính thức phải được tính
và xác nhận từ backend.

## 12. Invoice Protection

Trước khi tạo hoặc cập nhật chỉ số,
backend kiểm tra Invoice theo:

- roomId
- month
- year

Nếu hóa đơn đã tồn tại,
API trả về HTTP 409 Conflict.

Module Invoice phải sử dụng cùng
cơ chế khóa Room trong transaction
để ngăn xung đột ghi đồng thời.

## 13. Transaction Management

MongoDB transactions được sử dụng
cho các thao tác ghi chỉ số.

Mục tiêu:

- Atomic operations.
- Duplicate prevention.
- Data consistency.
- Concurrency control.
- Transaction rollback.

Room document được cập nhật trong transaction
để tạo xung đột ghi khi có các thao tác
đồng thời trên cùng một phòng.

## 14. Security

- JWT Authentication.
- Role-based authorization.
- Owner data isolation.
- Input validation.
- ObjectId validation.
- Duplicate prevention.
- Protected invoice periods.

## 15. HTTP Status Codes

| Status | Description |
| --- | --- |
| 200 | Success |
| 201 | Created |
| 400 | Invalid request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Business rule conflict |
| 500 | Internal server error |

## 16. Redux Toolkit

Store key:

    readings

Async thunks:

- fetchReadingOptions
- fetchReadings
- saveBulkReadings

Managed state:

- readings
- rooms
- buildings
- month
- year
- loading
- listLoading
- saving
- error
- success
- summary

Request IDs được sử dụng để hạn chế
ghi đè state bằng phản hồi cũ.

## 17. Frontend

Route:

    /owner/meters

Main component:

    client/src/pages/owner/MeterReadings.jsx

Styles:

    client/src/styles/meter-readings.css

API client:

    client/src/api/meterReadingApi.js

Redux slice:

    client/src/store/readingSlice.js

## 18. Automated Testing

Test file:

    server/tests/meterReading.test.js

Run command:

    npm --prefix server run test:meter

Verified result:

- Business test cases: 34
- Node.js tests: 35
- Passed: 35
- Failed: 0
- Skipped: 0

Testing coverage includes:

- Authentication.
- Authorization.
- Owner isolation.
- Input validation.
- Reading creation.
- Reading update.
- Duplicate prevention.
- Period filtering.
- Previous reading suggestions.
- Reading continuity.
- Bulk operations.
- Invoice locks.
- Concurrent creation.
- Database consistency.

## 19. Test Database Isolation

Automated testing uses:

- Temporary MongoDB database.
- Random database name.
- Independent JWT secret.
- Temporary Express server.
- Test data fixtures.
- Database cleanup after testing.

## 20. Manual Acceptance Testing

- Kiểm tra danh sách phòng.
- Chọn tháng và năm.
- Lọc dãy trọ.
- Tìm kiếm phòng.
- Nhập chỉ số cũ và mới.
- Kiểm tra lượng tiêu thụ.
- Kiểm tra chi phí dự kiến.
- Lưu nhiều phòng cùng lúc.
- Tải lại trang và xác nhận dữ liệu.
- Kiểm tra lỗi nhập chỉ số không hợp lệ.

## 21. Limitations

- Chưa hỗ trợ thay thế hoặc đặt lại công tơ.
- Chưa hỗ trợ lịch sử đơn giá điện nước.
- Chưa mô phỏng lỗi ghi giữa transaction
  trong bộ kiểm thử tự động hiện tại.
- Tích hợp hóa đơn cần được kiểm thử ở A4.
- Cần nghiệm thu lại sau khi merge các module.

## 22. Conclusion

Module A3 đã triển khai các chức năng
quản lý chỉ số điện nước, Redux Toolkit,
giao diện quản lý và kiểm tra dữ liệu.

Bộ kiểm thử Backend hiện tại đạt 35/35 PASS.

Bước tiếp theo là nghiệm thu tổng thể,
đồng bộ develop và triển khai module A4
quản lý hóa đơn và thanh toán.
