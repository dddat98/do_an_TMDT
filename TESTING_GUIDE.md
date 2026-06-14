# FruitMart - Hướng dẫn Test & Chạy Ứng dụng

## 🎯 Tóm tắt các sửa chữa đã thực hiện (Giai đoạn 4)

### ✅ 1. Wire Seller Vouchers Route

- Thêm import `Vouchers` trong `App.tsx`
- Thêm route: `/seller/vouchers` → `SellerProtectedRoute` + Vouchers page
- **Test**: Seller có thể vào `/seller/vouchers` để quản lý mã giảm giá

### ✅ 2. Sửa Navigation Links

- **Home.tsx**:

  - "Mua ngay" → `/`
  - "Xem ưu đãi" → `/categories`
  - Category cards → `/categories?cat=<tên_danh_mục>`
  - "Xem thêm" → `/categories`
- **MainLayout.tsx** (Header):

  - "Danh mục" → `/categories`
  - "Tài khoản" → `/login` (chưa login) hoặc `/wallet` (đã login)
  - Mobile menu áp dụng logic tương tự

### ✅ 3. Tạo Categories Page

- File: `code/src/pages/Categories.tsx`
- Tính năng:

  - Hiển thị danh sách danh mục từ products
  - Filter sản phẩm theo danh mục
  - Query string: `/categories?cat=Táo`
- Routes trong `App.tsx`:

  - `/categories` → Categories page

### ✅ 4. Sửa Cart → Invoice Navigation

- **Problem**: React Router v6 không hỗ trợ `state` prop trên `Link`
- **Solution**: Sửa Cart.tsx để dùng `useNavigate()` thay vì `<Link>`
- **Code**:
  ```tsx
  const navigate = useNavigate();
  // ...
  onClick={() => navigate("/invoice", { state: { invoice: invoiceSnapshot } })}
  ```

### ✅ 5. Sửa TypeScript Errors

- Thêm `BackendProduct` type
- Thêm "topup" vào Transaction type
- Thêm `orderId` field optional vào Order type
- Xóa unused imports/variables
- Fix Order.id type issues

### ✅ 6. Xóa Dead Code

- Xóa `code/src/pages/Cart.tsx` (cũ)
- Xóa `code/src/pages/ProductDetail.tsx` (cũ)

---

## 🚀 Cách chạy ứng dụng

### Bước 1: Setup Backend

```bash
cd backend

# Copy env file
cp .env.example .env

# Edit .env với database credentials của bạn
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=... 
# DB_NAME=fruit_ecommerce
# OPENAI_API_KEY=sk-...  (optional)
# PAYPAL_CLIENT_ID=... (optional)

# Install dependencies
npm install

# Run migrations
npm run db:migrate

# Start backend
npm run dev
```

**Expected**: `✅ Server running on http://localhost:5000`

### Bước 2: Setup Frontend

```bash
cd code

# Install dependencies
npm install

# Start dev server
npm run dev
```

**Expected**: `VITE v8.0.12 ...`

### Bước 3: Mở trình duyệt

```
http://localhost:5173 (hoặc port khác nếu có conflict)
```

---

## ✅ Test Checklist

### 1️⃣ Navigation Links

- [ ] Trang Home: Click "Mua ngay" → chở lại Home (/)
- [ ] Trang Home: Click "Xem ưu đãi" → chuyển sang Categories (/categories)
- [ ] Trang Home: Click category card → Categories với filter (?cat=...)
- [ ] Header: Click "Danh mục" → Categories (/categories)
- [ ] Header: Click "Tài khoản" (chưa login) → Login (/login)

### 2️⃣ Seller Vouchers (yêu cầu seller account)

- [ ] Login as seller
- [ ] Vào `/seller/dashboard`
- [ ] Click vào menu → Vouchers
- [ ] Hoặc truy cập `/seller/vouchers`
- [ ] Tạo voucher mới, sửa, xóa

### 3️⃣ Product Flow

- [ ] Home → Click "Thêm vào giỏ" → toast thành công
- [ ] Click "Giỏ hàng" (header) → Cart page
- [ ] Verify số lượng & tổng tiền
- [ ] Click "Tiếp tục thanh toán" → **Invoice page** ✨ (NEW)
- [ ] Fill form, choose payment method
- [ ] Click "Xác nhận" → Orders page ✅

### 4️⃣ Categories Page (NEW)

- [ ] Vào `/categories`
- [ ] Verify danh sách categories từ products
- [ ] Click category → filter products
- [ ] Verify "Tất cả" button
- [ ] ProductCard click "Xem chi tiết" → ProductDetail

### 5️⃣ Mobile Navigation

- [ ] Resize trình duyệt về mobile (< 768px)
- [ ] Click menu button → open menu
- [ ] Click "Danh mục" → Categories
- [ ] Click "Giỏ hàng" → Cart
- [ ] Click "Tài khoản" → Login/Wallet

---

## 📋 Luồng chạy chính (Happy Path)

```
Home (/)
  ↓ [Click "Mua ngay" hoặc category card]
Categories (/categories?cat=...)
  ↓ [Click "Xem chi tiết" trên ProductCard]
ProductDetail (/product/:id)
  ↓ [Click "Thêm vào giỏ"]
Home (toast: "Đã thêm vào giỏ")
  ↓ [Click "Giỏ hàng" header]
Cart (/cart)
  ↓ [Click "Tiếp tục thanh toán"]
Invoice (/invoice)  ✨ FIX COMPLETED
  ↓ [Fill form + payment method]
Orders (/orders)
```

---

## 🐛 Common Issues & Solutions

### ❌ Issue: "Cannot GET /invoice"

**Solution**: Rebuild frontend

```bash
cd code && npm run build
npm run dev
```

### ❌ Issue: Backend not responding

**Solution**: Check backend running

```bash
curl http://localhost:5000/api/health
# Should return: { "success": true, ... }
```

### ❌ Issue: Categories page empty

**Solution**:

- Check backend API returning products
- Verify products have `category` field
- Check browser console for API errors

### ❌ Issue: Cart → Invoice doesn't navigate

**Solution**:

- Clear browser cache
- Rebuild frontend: `npm run build && npm run dev`
- Check browser console for errors

### ❌ Issue: CORS errors

**Solution**: Check backend CORS config

```bash
# In backend/src/config/index.ts
# Verify CORS is allowing frontend origin
```

---

## 📁 File Changes Summary

| File               | Change                        | Reason                    |
| ------------------ | ----------------------------- | ------------------------- |
| `App.tsx`        | Added Vouchers import + route | Wire seller vouchers      |
| `Home.tsx`       | Fixed "#" → "/categories"    | Enable navigation         |
| `MainLayout.tsx` | Added useAuth + logic         | Dynamic header links      |
| `Cart.tsx`       | Changed Link to navigate()    | Fix Router v6 state issue |
| `Categories.tsx` | NEW file                      | Category browsing         |
| `types/index.ts` | Added BackendProduct, orderId | Type fixes                |
| `Products.tsx`   | Removed unused state          | Cleanup                   |
| `Orders.tsx`     | Fixed order.id handling       | Type safety               |

---

## 🎉 Done!

Tất cả các liên kết giữa các trang đã được sửa. Ứng dụng bây giờ có thể:
✅ Navigate giữa Home → Categories → Product → Cart → Invoice → Orders
✅ Seller có thể quản lý vouchers
✅ Header navigation hoạt động đúng
✅ Mobile navigation tương ứng

Hãy test theo checklist trên!
