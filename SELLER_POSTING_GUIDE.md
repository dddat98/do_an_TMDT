# 📝 Hướng Dẫn Đăng Bài Bán Sản Phẩm (Seller)

## 🎯 Tổng Quan

Hệ thống cho phép Seller (Người Bán) dễ dàng đăng sản phẩm lên sàn để bán cho Buyer (Khách Hàng). Khi Seller đăng sản phẩm:

✅ Sản phẩm tự động cập nhật vào hệ thống  
✅ Buyer sẽ thấy được ngay trên trang chủ/danh mục  
✅ Buyer có thể xem chi tiết, thêm vào giỏ, và thanh toán  
✅ Seller quản lý hàng bán trong dashboard

---

## 🚀 Các Bước Đăng Sản Phẩm

### 1️⃣ Đăng Nhập Seller Account

```
1. Vào http://localhost:5176/login
2. Email: seller@example.com
3. Password: 123456
4. Bấm Login
5. ✅ Chuyển hướng tới /seller/dashboard
```

### 2️⃣ Vào Mục "Đăng Bài"

**Cách 1: Qua Sidebar Menu**
```
1. Sidebar trái → Mục "📝 Đăng Bài" (nổi bật màu xanh)
2. Click → Chuyển tới /seller/add-product
```

**Cách 2: Qua Trang Sản Phẩm**
```
1. Sidebar → "Quản lý sản phẩm"
2. Nút "Đăng Sản Phẩm Mới" (góc phải trên)
3. Click → Chuyển tới form đăng bài
```

### 3️⃣ Điền Thông Tin Sản Phẩm

#### **Bắt Buộc** (*)

| Trường | Ví Dụ | Ghi Chú |
|--------|-------|--------|
| Hình Ảnh | JPG/PNG | ≤5MB, tối đa 8 ảnh. Ảnh 1 là ảnh đại diện |
| Tên Sản Phẩm | "Nho xanh không hạt" | Tối đa 100 ký tự |
| Danh Mục | Táo, Chuối, Dâu tây... | Chọn từ dropdown |
| Giá | 189000 | Đơn vị: ₫ (Đồng) |
| Đơn Vị | kg, hộp, quả... | Cách tính số lượng |
| Stock | 50 | Số lượng có sẵn |

#### **Tùy Chọn**

| Trường | Ví Dụ | Ghi Chú |
|--------|-------|--------|
| Mô Tả Chi Tiết | "Nho tươi, ngọt, chứa vitamin..." | Tối đa 500 ký tự |
| Discount | 15 | Phần trăm giảm giá (0-100%) |
| Nguồn Gốc | "Đà Lạt, Việt Nam" | Địa phương sản xuất |
| Ngày Thu Hoạch | 2026-05-18 | Ngày chọn từ calendar |

### 4️⃣ Tải Lên Hình Ảnh

```
1. Kéo thả ảnh vào vùng
   HOẶC Click "Chọn Ảnh" → Chọn file
2. Hỗ trợ JPG, PNG
3. Tối đa 8 ảnh
4. Xem preview trước khi đăng
5. Click "X" trên ảnh để xóa
```

**💡 Mẹo:**
- Ảnh đầu tiên = ảnh đại diện (hiển thị trên trang chủ)
- Dùng ảnh sắc nét, có ánh sáng tốt
- Nên có 3-4 ảnh khác nhau (toàn cảnh, chi tiết, v.v.)

### 5️⃣ Xác Nhận Thông Tin

```
1. Kiểm tra toàn bộ thông tin
2. Bấm "✅ Đăng Sản Phẩm"
3. ⏳ Xử lý (1-2 giây)
4. ✅ Toast: "Sản phẩm đã được đăng thành công!"
5. Tự động quay lại /seller/products
```

---

## 📊 Quản Lý Sản Phẩm Đã Đăng

### Xem Danh Sách

```
Sidebar → "Quản lý sản phẩm" → /seller/products
```

**Thông Tin Hiển Thị:**
- 📷 Ảnh sản phẩm
- 📝 Tên + danh mục + đơn vị
- 💰 Giá bán (nếu có discount sẽ hiển thị)
- 📦 Stock (xanh = có hàng, đỏ = hết hàng)
- ⭐ Rating + số reviews

### Sửa/Xóa Sản Phẩm

| Hành Động | Nút | Kết Quả |
|-----------|-----|--------|
| Sửa | 📝 Sửa | Chuyển tới form edit (chưa implement) |
| Xóa | 🗑️ Xóa | Xóa khỏi danh sách (demo) |

---

## 💡 Ví Dụ Hoàn Chỉnh

### Đăng sản phẩm "Nho xanh không hạt"

```
Hình Ảnh:     [Kéo thả ảnh nho 3-4 tấm]
Tên:          Nho xanh không hạt
Danh Mục:     Nho
Giá:          189000
Đơn Vị:       kg
Stock:        50
Discount:     14%
Mô Tả:        Nho xanh tươi, ngọt tự nhiên, giàu vitamin C
              Tính tươi ngon lâu, bảo quản tại tủ lạnh
              Xuất xứ: Đà Lạt
Nguồn Gốc:    Đà Lạt, Việt Nam
Ngày Thu Hoạch: 2026-05-18

→ Bấm "✅ Đăng Sản Phẩm"
→ Chờ 1-2 giây
→ ✅ Toast: "Sản phẩm đã được đăng thành công!"
→ Quay về /seller/products
```

---

## 🔍 Kiểm Chứng Sản Phẩm Đã Đăng

### Trên Trang Seller
```
/seller/products → Thấy sản phẩm trong danh sách
```

### Trên Trang Buyer
```
1. Logout seller → Login buyer (buyer@example.com / 123456)
2. Vào trang chủ (/)
3. Scroll down → Thấy sản phẩm vừa đăng
   HOẶC
4. Vào /categories → Thấy sản phẩm theo danh mục
5. Click sản phẩm → Xem chi tiết
6. Bấm "Thêm vào giỏ" → Thêm vào cart
7. Checkout & thanh toán ✅
```

---

## ⚠️ Lưu Ý Quan Trọng

### ✅ Phải Làm

- ✅ Tải lên ít nhất **1 hình ảnh**
- ✅ Điền **tên, danh mục, giá, stock**
- ✅ Dùng **ảnh chất lượng cao** (nettes, rõ nét)
- ✅ Mô tả **chi tiết và trung thực**
- ✅ Cập nhật **stock thường xuyên**
- ✅ **Đáp ứng nhanh** các câu hỏi từ buyer

### ❌ Tránh Làm

- ❌ Upload ảnh **mờ, chất lượng kém**
- ❌ Mô tả **sai lệch, quảng cáo dối**
- ❌ Để stock = 0 mà không xóa sản phẩm
- ❌ Đăng sản phẩm **spam hoặc trùng lặp**
- ❌ Đặt giá **quá cao so với thị trường**

---

## 🎯 Flow Hoàn Chỉnh

```
Seller Dashboard
    ↓
📝 Đăng Bài
    ↓
Form nhập thông tin + upload ảnh
    ↓
Bấm "✅ Đăng Sản Phẩm"
    ↓
[Backend] Lưu vào database
    ↓
✅ Toast + Redirect /seller/products
    ↓
Danh sách sản phẩm update
    ↓
Buyer thấy được sản phẩm trên /
    ↓
Buyer thêm vào giỏ → Checkout → Thanh toán
    ↓
Seller thấy đơn hàng trong "Đơn hàng" menu
```

---

## 🚨 Troubleshooting

| Vấn Đề | Nguyên Nhân | Giải Pháp |
|--------|-----------|----------|
| **"Vui lòng tải lên ít nhất 1 ảnh"** | Chưa upload ảnh | Tải lên >= 1 ảnh |
| **"Giá phải lớn hơn 0"** | Giá = 0 | Nhập giá > 0 |
| **Sản phẩm không hiển thị trên trang chủ** | Chưa refresh | F5 reload trang |
| **Toast "Không thể lưu sản phẩm"** | Backend error | Kiểm tra console log |
| **Form không gửi được** | Validation fails | Kiểm tra tất cả field bắt buộc |

---

## 📚 Các Mục Liên Quan

- 📦 **Quản Lý Sản Phẩm**: `/seller/products`
- 🎟️ **Mã Giảm Giá**: `/seller/vouchers`
- 📊 **Đơn Hàng**: `/seller/orders`
- 💰 **Doanh Thu**: `/seller/revenue`
- 💸 **Rút Tiền**: `/seller/withdraw`

---

## ✨ Tính Năng Sắp Tới

- [ ] Edit sản phẩm đã đăng
- [ ] Bulk upload sản phẩm (CSV)
- [ ] QR code cho từng sản phẩm
- [ ] Analytics (lượt xem, bán chạy, v.v)
- [ ] Tự động adjust stock khi bán
- [ ] Shipping cost estimation

---

## 📞 Hỗ Trợ

Nếu gặp vấn đề:
1. Kiểm tra console (F12) xem error message
2. Xem Troubleshooting table trên
3. Kiểm tra backend logs
4. Liên hệ team support

---

**Happy Selling! 🎉**
