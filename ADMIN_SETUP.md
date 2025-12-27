# 🔧 Hướng dẫn Setup Admin Panel

## 1. Thêm API Endpoints vào backend-example.js

Mở file `backend-example.js` và thêm các endpoints từ file `admin-endpoints.js` vào cuối file (trước `app.listen`).

Hoặc copy nội dung từ `admin-endpoints.js` và paste vào `backend-example.js`.

## 2. Serve Admin HTML

Thêm vào `backend-example.js` (sau khi require express, trước các routes):

```javascript
const path = require('path');

// Serve static files (nếu chưa có)
app.use(express.static(__dirname));

// Serve admin.html
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});
```

Hoặc nếu đã có static files, chỉ cần thêm route `/admin`:

```javascript
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});
```

## 3. Sửa lỗi trong admin-endpoints.js (nếu có)

File `admin-endpoints.js` có thể cần sửa một số chỗ:
- Thay `db.database?.orders` thành `db.orders` nếu database structure khác
- Đảm bảo `key-manager` được require đúng path

## 4. Truy cập Admin Panel

Sau khi setup xong, truy cập:
```
http://localhost:3000/admin
```
(hoặc port mà backend đang chạy)

## 5. Tính năng Admin Panel

- ✅ Dashboard với thống kê tổng quan
- ✅ Quản lý Key (xem stats, reload cache)
- ✅ Quản lý Đơn hàng (xem danh sách, filter, chi tiết)
- ✅ Xác nhận thanh toán thủ công
- ✅ Xem chi tiết key và orders


