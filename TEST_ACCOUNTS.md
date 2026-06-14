# 🔐 Test Accounts & Hướng Dẫn

## ✅ Vấn Đề Đã Sửa
- **✔️ Sửa vite.config.ts** - Proxy `/api` từ port 5001 → **5000** (đúng port backend)
- **✔️ Xóa phần demo login** - Không còn Debug page
- **✔️ Chỉnh lại Invoice** - Thanh toán hoạt động với 3 phương thức
- **✔️ Redirect đúng theo role** - Admin, Seller, Buyer tự động redirect

---

## 🔑 Test Accounts (Seed Data)

Hệ thống tự động tạo 3 tài khoản test khi start backend:

| Vai Trò | Email | Mật Khẩu | Redirect Sau Login |
|---------|-------|----------|-------------------|
| 👨‍💼 **Admin** | `admin@example.com` | `123456` | `/admin` |
| 🛍️ **Seller** | `seller@example.com` | `123456` | `/seller/dashboard` |
| 👤 **Buyer** | `buyer@example.com` | `123456` | `/` (Home) |

---

## 🚀 Cách Test

### 1️⃣ **Start Backend & Frontend**

```bash
# Terminal 1: Backend
cd backend
npm run dev
# Output: Server running on http://localhost:5000

# Terminal 2: Frontend
cd code
npm run dev
# Output: Local: http://localhost:5176 (hoặc port khác)
```

### 2️⃣ **Đăng Nhập Với Admin**

```
1. Vào http://localhost:5176/login
2. Email: admin@example.com
3. Password: 123456
4. Bấm Login
5. ✅ Sẽ redirect đến /admin (Bảng điều khiển Admin)
```

### 3️⃣ **Đăng Nhập Với Seller**

```
1. Vào http://localhost:5176/login
2. Email: seller@example.com
3. Password: 123456
4. Bấm Login
5. ✅ Sẽ redirect đến /seller/dashboard (Bảng điều khiển Người Bán)
```

### 4️⃣ **Đăng Nhập Với Buyer & Test Thanh Toán**

```
1. Vào http://localhost:5176/login
2. Email: buyer@example.com
3. Password: 123456
4. Bấm Login
5. ✅ Sẽ redirect đến / (Trang chủ)
6. Chọn sản phẩm → Thêm vào giỏ
7. Bấm Giỏ Hàng (🛒)
8. Bấm "Tiếp tục thanh toán"
9. Chọn phương thức thanh toán:
   - 📦 COD
   - 💰 Ví điện tử
   - 💳 PayPal
10. Nhập thông tin nhận hàng → Xác nhận
11. ✅ Thanh toán thành công!
```

### 5️⃣ **Xem Thông Tin Cá Nhân**

```
1. Đăng nhập xong
2. Bấm icon Người dùng (👤) ở menu trên
3. ✅ Vào /profile xem thông tin chi tiết
```

---

## 🔧 Troubleshooting

| Vấn Đề | Nguyên Nhân | Giải Pháp |
|--------|-----------|----------|
| **Login failed** | Proxy config sai | ✅ Đã sửa vite.config.ts (port 5000) |
| **Cannot connect to API** | Backend không chạy | Kiểm tra `npm run dev` ở backend folder |
| **Port 5176 (hoặc khác)** | Cảng 5173/5174/5175 đang dùng | Bình thường, Vite tự tìm port khác |
| **Redirect sai sau login** | AuthContext lỗi | Xóa localStorage, thử lại |
| **Thanh toán thất bại** | OrderService API error | Kiểm tra network tab ở DevTools |

---

## 📊 Kiến Trúc

```
Frontend (http://localhost:5176)
    ↓ /api calls
Vite Dev Server Proxy
    ↓ forward to
Backend (http://localhost:5000)
```

### Vite Config (vite.config.ts)
```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5000',  // ✅ Chính xác
      changeOrigin: true,
    },
  },
},
```

---

## 📝 Workflow Thanh Toán

```
1. Buyer thêm sản phẩm → Giỏ hàng
2. Bấm "Tiếp tục thanh toán" → /invoice
3. Kiểm tra đã login? 
   ✓ Có → Hiển thị form thanh toán
   ✗ Không → Redirect /login
4. Chọn phương thức:
   - COD: Tạo đơn status "pending"
   - Wallet: Kiểm tra balance, trừ tiền, status "paid"
   - PayPal: Tạo pending order, PayPal capture
5. ✅ Xong → Redirect /orders
```

---

## 🎯 Kiểm Tra Kết Quả

✅ **Đăng nhập admin** → Vào /admin  
✅ **Đăng nhập seller** → Vào /seller/dashboard  
✅ **Đăng nhập buyer** → Vào /  
✅ **Thanh toán COD** → Đơn status "pending"  
✅ **Thanh toán Wallet** → Đơn status "paid" + trừ tiền  
✅ **Thanh toán PayPal** → Đơn status "pending" (chờ capture)  
✅ **Xem profile** → /profile hiển thị user info  

---

## 🚨 Quan Trọng

- **Không được xóa** `vite.config.ts` - Nó chứa proxy config quan trọng
- **Backend phải chạy trước** - Frontend phụ thuộc vào API backend
- **Port 5000** - Backend port (fixed)
- **Port 5173-5176** - Frontend port (auto-adjust nếu bận)

Happy testing! 🎉
