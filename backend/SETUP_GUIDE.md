# Fruit E-commerce Backend - Setup & Installation Guide

## 📋 Prerequisites

Trước khi bắt đầu, bạn cần chuẩn bị những thứ sau:

### 1. **Node.js & npm**
- Download: https://nodejs.org/ (LTS version 18+)
- Verify: `node --version` và `npm --version`

### 2. **MySQL Database**
Có 2 cách setup:

#### Cách A: Install MySQL trực tiếp
- Download: https://dev.mysql.com/downloads/mysql/
- Hoặc dùng: `brew install mysql` (Mac) / `choco install mysql` (Windows)

#### Cách B: Dùng Docker (Recommended)
```bash
# Install Docker từ https://www.docker.com/

# Tạo MySQL container
docker run --name fruit-mysql \
  -e MYSQL_ROOT_PASSWORD=root_password \
  -e MYSQL_DATABASE=fruit_ecommerce \
  -p 3306:3306 \
  -d mysql:8.0
```

### 3. **OpenAI API Key**
- Sign up: https://platform.openai.com/signup
- Get API Key: https://platform.openai.com/account/api-keys
- Thêm credits vào account (free trial có $5)

### 4. **PayPal Sandbox Account** (Optional - for payment testing)
- Sign up: https://developer.paypal.com/
- Tạo Sandbox app để lấy Client ID & Secret

---

## 🚀 Installation Steps

### Step 1: Setup Database Connection
```bash
cd backend

# Copy environment template
cp .env.example .env

# Edit .env file with your credentials
```

#### If you want Docker
Copy the Docker template instead:
```bash
copy .env.docker.example .env
```
Then set `OPENAI_API_KEY` in `backend/.env`.

**Edit `.backend/.env`:**
```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root_password  # Change this!
DB_NAME=fruit_ecommerce
DB_PORT=3306

# JWT Secrets (CHANGE THESE!)
JWT_SECRET=your_very_secure_random_jwt_secret_key_here_at_least_32_chars
JWT_REFRESH_SECRET=another_very_secure_random_refresh_key_here_32_chars

# OpenAI
OPENAI_API_KEY=sk-your-actual-api-key-here

# PayPal (Optional)
PAYPAL_CLIENT_ID=your_sandbox_client_id
PAYPAL_CLIENT_SECRET=your_sandbox_secret
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Setup Database Schema
```bash
# Chạy migrations để tạo database tables
npm run db:migrate
```

**Output mong đợi:**
```
✅ Database connected successfully
✅ All migrations completed successfully
```

### Step 4: Start Development Server
```bash
npm run dev
```

**Output mong đợi:**
```
✅ Server running on http://localhost:5000
📝 Environment: development
✅ Database connection successful
✅ All migrations completed successfully
```

---

## 🧪 Test API

### 1. **Test Server Health** (không cần auth)
```bash
curl http://localhost:5000/api/health
```

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-18T10:30:00Z"
}
```

### 2. **Register New User**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "phone": "0123456789",
    "role": "buyer"
  }'
```

### 3. **Login**
```bash
curl -X POST http://localhost:5000/api/auth/login \

  What it starts:
  - MySQL on `localhost:3306`
  - Backend on `http://localhost:5000`

  If this is your first run, Docker will create the MySQL volume automatically.
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "buyer",
      ...
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 4. **Test Chatbot**
```bash
# Get access token từ login response trên

curl -X POST http://localhost:5000/api/chatbot/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "message": "What fruits do you have available?"
  }'
```

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts          # Database connection
│   │   └── index.ts             # App configuration
│   ├── controllers/
│   │   ├── authController.ts
│   │   └── chatbotController.ts
│   ├── middleware/
│   │   ├── auth.ts              # JWT authentication
│   │   ├── errorHandler.ts      # Error handling
│   │   └── rateLimiter.ts       # Rate limiting
│   ├── models/
│   │   └── types.ts             # TypeScript types
│   ├── routes/
│   │   ├── auth.ts
│   │   └── chatbot.ts
│   ├── services/
│   │   ├── authService.ts       # Authentication logic
│   │   └── chatbotService.ts    # Chatbot logic
│   ├── validators/
│   │   └── index.ts             # Input validation
│   ├── utils/
│   │   ├── helpers.ts           # Utility functions
│   │   └── logger.ts            # Logging
│   ├── database/
│   │   └── migrate.ts           # Database migrations
│   ├── constants/
│   │   └── index.ts             # Constants & enums
│   └── index.ts                 # Entry point
├── logs/                        # Auto-generated logs
├── dist/                        # Compiled JavaScript
├── package.json
├── tsconfig.json
├── .env.example
├── .eslintrc.json
└── README.md
```

---

## 🐛 Common Issues & Solutions

### ❌ Error: "connect ECONNREFUSED 127.0.0.1:3306"
**Solution:** MySQL is not running
```bash
# Mac
brew services start mysql

# Windows
net start MySQL80

# Docker
docker start fruit-mysql
```

### ❌ Error: "ER_ACCESS_DENIED_FOR_USER"
**Solution:** Database credentials are wrong in `.env`
```bash
# Check MySQL is running with correct password
mysql -u root -p
```

### ❌ Error: "Cannot find module 'openai'"
**Solution:** Dependencies not installed
```bash
npm install
```

### ❌ Error: "OPENAI_API_KEY not configured"
**Solution:** OpenAI key is missing
- Go to https://platform.openai.com/account/api-keys
- Copy your API key
- Paste in `.env` file as `OPENAI_API_KEY=sk-...`

### ❌ Error: "Port 5000 already in use"
**Solution:** Another app using port 5000
```bash
# Change PORT in .env
PORT=5001

# Or kill the process using port 5000
# On Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# On Mac/Linux:
lsof -i :5000
kill -9 <PID>
```

---

## 📊 Database Schema Overview

### Key Tables:
1. **users** - User accounts (buyers, sellers, admins)
2. **seller_info** - Seller profile information
3. **products** - Product listings
4. **orders** - Customer orders
5. **cart_items** - Shopping cart
6. **wallets** - Digital wallets
7. **chat_messages** - Chatbot conversations
8. **reviews** - Product reviews
9. **vouchers** - Discount codes

---

## 🔐 Security Features Implemented

✅ **Password Hashing** - bcryptjs with salt rounds  
✅ **JWT Authentication** - Access & Refresh tokens  
✅ **Rate Limiting** - Prevent brute force attacks  
✅ **Input Validation** - Express validator on all endpoints  
✅ **CORS** - Cross-origin resource sharing configured  
✅ **Helmet** - HTTP security headers  
✅ **Error Handling** - Comprehensive error handling  
✅ **Logging** - All operations logged with Winston  

---

## 📝 Next Steps

After backend is running:

1. **Build Product API** (Stage 2)
   - Create, read, update, delete products
   - Inventory management
   - Search & filtering

2. **Build Cart & Checkout** (Stage 3)
   - Shopping cart operations
   - Voucher system
   - Shipping fee calculation

3. **Build Order & Payment** (Stage 4)
   - Order creation & tracking
   - PayPal integration
   - Wallet system

4. **Update Frontend** (React)
   - Connect to backend API
   - User authentication flow
   - Product listing & search
   - Shopping cart & checkout
   - Chatbot integration

---

## 📞 Support

If you encounter issues:
1. Check logs in `backend/logs/` folder
2. Verify all `.env` variables are set
3. Ensure database is running
4. Check Node.js & npm versions
5. Review error messages carefully

**Happy coding! 🎉**
