# ➕ Cách Thêm Key

## Cách 1: Thêm trực tiếp vào file

### Key 1 Ngày
Mở file `key/1d.txt` và thêm key vào cuối:
```
KEY123456789
KEY987654321
```

### Key 1 Tuần
Mở file `key/7d.txt.txt` và thêm key vào cuối:
```
KEYABC123XYZ
KEYDEF456UVW
```

### Key 1 Tháng
Mở file `key/30d.txt` và thêm key vào cuối:
```
KEYGHI789RST
KEYJKL012MNO
```

## Cách 2: Dùng script (Khuyến nghị)

```bash
node add-keys.js
```

Script sẽ:
1. Hỏi loại key muốn thêm
2. Cho nhập từng key
3. Tự động kiểm tra key trùng
4. Thêm vào file

## 📋 Format Key

- Mỗi key một dòng
- Không có khoảng trắng đầu/cuối
- Dòng bắt đầu bằng `#` là comment (bỏ qua)
- Dòng trống sẽ bỏ qua

Ví dụ:
```
# Đây là comment
KEY123456789
KEY987654321

# Key mới
KEYABC123XYZ
```

## 🔍 Kiểm tra Key

### Xem stats
```bash
view-keys.bat
```

Hoặc qua API:
```
http://localhost:3000/api/key-stats
```

## ⚠️ Lưu ý

1. **Restart server** sau khi thêm key mới
2. **Backup** folder `key/` thường xuyên
3. **Không xóa** file `keydaban/keydaban` (lưu key đã bán)

## 🔄 Reload Key

Sau khi thêm key, restart server:
```bash
# Dừng server (Ctrl+C)
# Chạy lại
node backend-example.js
```

---

**Đơn giản: Mở file, thêm key, restart server!**


