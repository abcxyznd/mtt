# 🚀 THEME - VietQR Payment Integration

## ⚡ Quick Start (CỰC ĐƠN GIẢN!)

### Chỉ cần 2 bước:

**Bước 1: Cài dependencies**
```bash
npm install
```

**Bước 2: Chạy server**
```bash
node backend-example.js
```

**Xong!** Database tự động tạo file `theme_payment.db` - không cần setup gì!

---

## 🗄️ Database: JSON File

- ✅ **Không cần MySQL**
- ✅ **Không cần SQLite**
- ✅ **Không cần compile/build tools**
- ✅ **Chỉ là file JSON đơn giản**
- ✅ **Tự động tạo và lưu**

Database file: `database.json` (tự động tạo trong thư mục project)

---

## 📦 Yêu cầu

- **Node.js** v14+ (chỉ cần thế thôi!)

---

## 🔧 Cấu hình

### File .env
```env
# PayOS (lấy từ PayOS Dashboard)
PAYOS_CLIENT_ID=...
PAYOS_API_KEY=...
PAYOS_CHECKSUM_KEY=...

# VietQR (optional)
VIETQR_CLIENT_ID=...
VIETQR_API_KEY=...
```

Copy từ `env.example` và cập nhật thông tin.

**Lưu ý**: SQLite không cần config database!

---

## 📁 Cấu trúc Project

```
THEME/
├── backend-example.js      # Backend server
├── database-json.js       # JSON database
├── key-manager.js         # Quản lý key từ file
├── database.json          # Database file (tự động tạo)
├── key/                   # Folder chứa key
│   ├── 1d.txt            # Key 1 ngày
│   ├── 7d.txt.txt        # Key 1 tuần
│   ├── 30d.txt           # Key 1 tháng
│   └── keydaban/         # Key đã bán
│       └── keydaban
├── index.html             # Frontend
├── js/
│   └── main.js            # Frontend logic
├── env.example            # Config template
└── package.json
```

---

## 🚀 Chạy Server

```bash
node backend-example.js
```

Nếu thành công sẽ thấy:
```
✅ Database file created
✅ Database initialized successfully
✅ Server running on port 3000
```

---

## 🌐 Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/api/payos/create-payment/` | Tạo thanh toán |
| GET | `/api/payos/payment-info/:orderId` | Lấy thông tin thanh toán |
| GET | `/api/payos/payment-status/:orderId` | Kiểm tra trạng thái |
| GET | `/api/payos/qr/:orderId` | Lấy QR code |
| POST | `/api/payos/webhook/` | PayOS webhook |
| POST | `/api/validate-coupon/` | Validate mã giảm giá |
| GET | `/api/key-stats` | Xem thống kê key |
| GET | `/api/health` | Health check (có key stats) |

---

## ✨ Tính năng

- ✅ Thanh toán VietQR
- ✅ PayOS integration
- ✅ JSON database (tự động)
- ✅ Key management từ file
- ✅ Mã giảm giá (coupons)
- ✅ Auto-detect payment
- ✅ Email notification
- ✅ Payment logging

---

## 📊 Quản lý Data

### Xem database
Chỉ cần mở file `database.json` bằng text editor!

Hoặc dùng JSON viewer online: https://jsonviewer.stack.hu/

### Cấu trúc file
```json
{
  "orders": { ... },
  "keys": { ... },
  "coupons": { ... },
  "pricing": { ... },
  "payment_logs": { ... }
}
```

---

## 💾 Backup

### Backup database
Chỉ cần copy file `database.json`!

```bash
copy database.json backup_20250101.json
```

### Restore
Copy file backup về:
```bash
copy backup_20250101.json database.json
```

---

## 🔍 Debug

### Kiểm tra database
```
http://localhost:3000/api/health
```

Xem:
```json
{
  "status": "ok",
  "database": "connected"
}
```

### Xem database file
File `database.json` nằm trong thư mục project - mở bằng text editor là xem được!

---

## 💡 Lợi ích JSON Database

- ✅ **CỰC ĐƠN GIẢN** - Chỉ là file JSON
- ✅ **Không cần compile** - Không cần build tools
- ✅ **Dễ đọc** - Mở file là xem được
- ✅ **Dễ backup** - Copy file là xong
- ✅ **Tự động lưu** - Mỗi 5 giây tự động save

---

## 📖 Tài liệu

- `KEY_MANAGEMENT.md` - Quản lý key từ file
- `THEM_KEY.md` - Cách thêm key
- `PAYOS_BACKEND_INTEGRATION.md` - Tích hợp PayOS

---

**Giờ chỉ cần `npm install` và `node backend-example.js` là xong!**

Developed with ❤️
