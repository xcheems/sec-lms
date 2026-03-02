# SEC LMS - Learning Management System

Hệ thống quản lý học tập cho trung tâm tiếng Anh SEC (Simple English Center).

## 📋 Yêu cầu

- **Node.js** >= 18
- **MongoDB** >= 6.0 (local hoặc MongoDB Atlas)
- **IntelliJ IDEA** với plugin Node.js

## 🚀 Cài đặt và chạy

### 1. Clone / mở project

Mở thư mục `sec-lms` trong IntelliJ IDEA.

### 2. Cài đặt dependencies

Mở Terminal trong IntelliJ (Alt + F12):

```bash
npm install
```

### 3. Cấu hình môi trường

Tạo file `.env.local` (đã có sẵn), chỉnh sửa nếu cần:

```env
MONGODB_URI=mongodb://localhost:27017/sec_lms
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000
```

Nếu dùng **MongoDB Atlas**, thay `MONGODB_URI`:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/sec_lms
```

### 4. Seed dữ liệu mẫu

```bash
npm run seed
```

### 5. Chạy ứng dụng

```bash
npm run dev
```

Mở trình duyệt: **http://localhost:3000**

## 🔐 Tài khoản mặc định

| Vai trò | Email | Mật khẩu |
|---------|-------|-----------|
| Admin | admin@sec.edu.vn | admin123 |
| Sale | sale@sec.edu.vn | sale123 |
| CAA | caa@sec.edu.vn | caa123 |
| Giảng viên | linhanh@sec.edu.vn | lect123 |
| Học viên | mai.pham@gmail.com | stu123 |

## 🏗️ Cấu trúc project

```
sec-lms/
├── pages/
│   ├── api/                    # Backend API Routes
│   │   ├── auth/               # NextAuth authentication
│   │   ├── users/              # CRUD người dùng
│   │   ├── courses/            # CRUD khóa học
│   │   ├── classes/            # CRUD lớp học
│   │   ├── attendance/         # Điểm danh
│   │   ├── grades/             # Bài tập & Điểm
│   │   ├── company/            # Thông tin công ty
│   │   └── stats/              # Thống kê dashboard
│   ├── dashboard.js            # Trang tổng quan
│   ├── users.js                # Quản lý người dùng
│   ├── courses.js              # Khóa học
│   ├── classes/
│   │   ├── index.js            # Danh sách lớp học
│   │   └── [id].js             # Chi tiết lớp học
│   ├── attendance.js           # Điểm danh
│   ├── grades.js               # Bài tập & Điểm
│   ├── company.js              # Thông tin công ty
│   ├── profile.js              # Hồ sơ cá nhân
│   └── login.js                # Đăng nhập
├── components/
│   └── Layout.js               # Sidebar layout
├── models/                     # MongoDB Mongoose models
│   ├── User.js
│   ├── Course.js
│   ├── Class.js
│   ├── Attendance.js
│   ├── Grade.js
│   └── Company.js
├── lib/
│   └── mongodb.js              # DB connection
├── scripts/
│   └── seed.js                 # Dữ liệu mẫu
└── styles/
    └── globals.css
```

## 👥 Phân quyền

| Tính năng | Admin | CAA | LECT | STU | SALE |
|-----------|-------|-----|------|-----|------|
| Thông tin công ty | Xem/Sửa | - | - | - | - |
| Quản lý người dùng | Full | Xem STU | - | - | Xem STU |
| Khóa học | Full | Xem | Xem | Xem | - |
| Lớp học | Full | Full | Xem lớp mình | Xem lớp mình | - |
| Điểm danh | Full | Full | Lớp mình | - | - |
| Bài tập/Điểm | Full | Xem | Chấm điểm | Xem điểm mình | - |

## 🔧 Cấu hình IntelliJ IDEA

1. Mở **File > Settings > Languages & Frameworks > Node.js**
2. Đảm bảo Node.js interpreter đã được cấu hình
3. Tạo **Run Configuration** mới:
   - Type: `npm`
   - Script: `dev`
   - Environment: thêm biến từ `.env.local`

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, Tailwind CSS, Recharts
- **Backend**: Next.js API Routes
- **Database**: MongoDB với Mongoose
- **Auth**: NextAuth.js (JWT)
