# 🏢 Hệ Thống Quản Lý Chung Cư (Apartment Management System)

> Đồ án Tốt nghiệp Kỹ sư Công nghệ Phần mềm - PTIT 2025

Hệ thống quản lý chung cư toàn diện giúp kết nối Ban quản lý và Cư dân, tích hợp thanh toán online, chat thời gian thực và trợ lý ảo AI.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Status](https://img.shields.io/badge/status-Completed-success.svg)

## 🌟 Tính Năng Nổi Bật

### 👨‍💼 Dành cho Ban Quản Lý (Admin)
- **Dashboard:** Thống kê doanh thu, tình trạng căn hộ bằng biểu đồ trực quan.
- **Quản lý Cư dân & Căn hộ:** Thêm, sửa, xóa, cấp tài khoản, import Excel.
- **Quản lý Dịch vụ:** Duyệt thẻ xe, quản lý phí dịch vụ, hóa đơn điện nước.
- **Chat Real-time:** Hỗ trợ cư dân trực tuyến (tích hợp thông báo chưa đọc).
- **Thông báo, Khảo sát & Phản ánh:** Gửi thông báo, tạo khảo sát và xử lý yêu cầu bảo trì/phản ánh.

### 👨‍👩‍👧‍👦 Dành cho Cư dân (Resident)
- **Trang cá nhân:** Xem thông tin căn hộ, xe cộ.
- **Thanh toán:** Xem hóa đơn và thanh toán online (PayPal Sandbox).
- **Tiện ích:** Đăng ký thẻ xe, đặt phòng sinh hoạt chung.
- **AI Chatbot:** Trợ lý ảo Google Gemini trả lời thắc mắc 24/7.
- **Phản ánh:** Gửi yêu cầu sửa chữa, khiếu nại tới BQL.

## 🛠 Công Nghệ Sử Dụng

| Phân hệ | Công nghệ |
| --- | --- |
| **Frontend** | ReactJS, Bootstrap 5, Socket.io-client |
| **Backend** | Node.js, Express.js, Socket.io |
| **Database** | PostgreSQL 18 |
| **AI Integration** | Google Gemini API |
| **Payment** | PayPal Sandbox SDK |

## 🚀 Hướng Dẫn Cài Đặt (Setup Guide)

### 1. Yêu cầu hệ thống
- Node.js (v18 trở lên)
- PostgreSQL (hoặc Docker để chạy `docker-compose.yml`)
- Git

### 2. Clone dự án
```bash
git clone https://github.com/Haianh25/quanlychungcu.git
cd quanlychungcu
```

### 3. Khởi tạo Database (PostgreSQL)
Có thể dùng PostgreSQL cài sẵn hoặc chạy Docker:
```bash
docker compose up -d
```
Sau đó tạo database `quan_ly_chung_cu` và import schema + dữ liệu mẫu:
```bash
createdb -U postgres quan_ly_chung_cu
psql -U postgres -d quan_ly_chung_cu -f database_utf8.sql
psql -U postgres -d quan_ly_chung_cu -f backend/migrations/001_missing_tables.sql
```

### 4. Cấu hình biến môi trường
Sao chép file mẫu `backend/.env.example` thành `backend/.env` và điền các giá trị phù hợp:
- `JWT_SECRET`: bắt buộc để khởi động backend.
- `DB_USER`, `DB_HOST`, `DB_DATABASE`, `DB_PASSWORD`, `DB_PORT` (mặc định `5432`).
- `GEMINI_API_KEY`, `EMAIL_USER`, `EMAIL_PASS`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`: tùy chọn cho AI, Email và PayPal Sandbox.

Ở Frontend, nếu dùng PayPal Sandbox, tạo `frontend/.env` với:
```env
REACT_APP_PAYPAL_CLIENT_ID=your_sandbox_client_id
```

### 5. Cài đặt & Chạy Backend
```bash
cd backend
npm install
npm start
```
Backend chạy tại `http://localhost:5000` (Swagger Docs: `http://localhost:5000/api-docs`).

### 6. Cài đặt & Chạy Frontend
```bash
cd frontend
npm install
npm start
```
Frontend chạy tại `http://localhost:3000`.

### 7. Đăng nhập Admin & Reset mật khẩu
- Trang đăng nhập Admin: `http://localhost:3000/admin/login`
- Trang Dashboard Admin: `http://localhost:3000/admin/dashboard`
- Đặt lại mật khẩu admin:
```bash
cd backend
node reset_admin_password.js "<mat_khau_moi>"
```

> **Lưu ý:** `package.json` ở thư mục gốc dùng cho bộ kiểm thử tự động trong thư mục `qa/` (Selenium, Newman, Jest).
