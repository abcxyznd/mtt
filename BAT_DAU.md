# 🚀 BẮT ĐẦU

## Setup lần đầu (3 bước)

### Bước 1: Setup MySQL
```bash
setup-database.bat
```
- Nhập thông tin MySQL (user/password)
- Tự động tạo database và tables

### Bước 2: Cài dependencies
```bash
npm install
```

### Bước 3: Chạy server
```bash
node backend-example.js
```

Xong! Mở browser: http://localhost:3000/index.html

---

## Lần sau (1 lệnh)

```bash
node backend-example.js
```

Hoặc:
```bash
npm start
```

---

## ⚠️ Lưu ý

### Nếu dùng XAMPP:
1. Mở XAMPP Control Panel
2. Start MySQL
3. Chạy `setup-database.bat`
4. Chạy `node backend-example.js`

### Password MySQL:
- XAMPP mặc định: để trống (không có password)
- MySQL Server: password bạn đã set khi cài

---

## ✅ Kiểm tra

### 1. MySQL đã chạy?
XAMPP: Xem MySQL status = "Running"

### 2. Database đã tạo?
```sql
mysql -u root -p
USE theme_payment;
SHOW TABLES;
```

### 3. Server đã sẵn sàng?
Mở: http://localhost:3000/api/health

Thấy:
```json
{
  "status": "ok",
  "database": "connected"
}
```
→ ✅ Sẵn sàng!

---

## 🎯 Tóm tắt

```
XAMPP → Start MySQL → setup-database.bat → npm install → node backend-example.js → Xong!
```

---

Xem `MYSQL_SETUP.md` để biết thêm chi tiết.


