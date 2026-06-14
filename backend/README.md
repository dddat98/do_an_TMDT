# Fruit E-commerce Platform - Backend API
## Graduation Thesis Project

### Project Overview
This is the backend API for a fruit e-commerce platform with the following features:
- User authentication & authorization (Buyer, Seller, Admin)
- Product & inventory management
- Shopping cart & checkout
- Order processing & payment (PayPal)
- Wallet system for buyers
- AI-powered chatbot (OpenAI)
- Dashboard & analytics

### Tech Stack
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **AI**: OpenAI API
- **Payment**: PayPal Sandbox
- **File Storage**: Multer + Cloudinary (optional)

### Project Structure
```
backend/
├── src/
│   ├── config/           # Configuration files
│   ├── controllers/       # Request handlers
│   ├── database/         # Database setup & migrations
│   ├── middleware/       # Express middleware
│   ├── models/           # Data models & types
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── validators/       # Input validation
│   ├── utils/            # Utility functions
│   ├── constants/        # Constants & enums
│   └── index.ts          # Entry point
├── dist/                 # Compiled JavaScript
├── package.json
├── tsconfig.json
└── .env.example
```

### Installation & Setup

#### Prerequisites
- Node.js 16+ installed
- MySQL 5.7+ or Docker with MySQL
- OpenAI API key
- PayPal Sandbox account

#### Step 1: Install Dependencies
```bash
cd backend
npm install
```

#### Step 2: Setup Environment Variables
```bash
cp .env.example .env
```
Edit `.env` with your configuration:
- Database credentials
- JWT secrets
- OpenAI API key
- PayPal credentials

#### Step 3: Setup Database
```bash
# Run migrations to create tables
npm run db:migrate

# (Optional) Seed database with sample data
npm run db:seed
```

#### Step 4: Run Development Server
```bash
npm run dev
```
Server will start on `http://localhost:5000`

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/forgot-password` - Request password reset

#### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (Seller only)
- `PUT /api/products/:id` - Update product (Seller only)
- `DELETE /api/products/:id` - Delete product (Seller only)

#### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/:itemId` - Update cart item
- `DELETE /api/cart/:itemId` - Remove cart item

#### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/cancel` - Cancel order

#### Payments
- `POST /api/payments/paypal/create` - Create PayPal payment
- `POST /api/payments/paypal/capture` - Capture PayPal payment
- `POST /api/payments/wallet` - Pay with wallet

#### Wallet
- `GET /api/wallet` - Get wallet balance
- `POST /api/wallet/topup` - Top up wallet
- `GET /api/wallet/transactions` - Get transaction history

#### Chatbot
- `POST /api/chatbot` - Send message to AI chatbot
- `GET /api/chatbot/history` - Get chat history

### Development Guidelines

#### Error Handling
All endpoints should:
1. Validate input using validators in `src/validators/`
2. Return appropriate HTTP status codes
3. Include error messages in response

Example error response:
```json
{
  "success": false,
  "message": "Validation error",
  "errors": {
    "email": "Invalid email format"
  }
}
```

#### Database Transactions
For critical operations (orders, payments), always use transactions:
```typescript
const connection = await pool.getConnection();
try {
  await connection.beginTransaction();
  // Operations here
  await connection.commit();
} catch (error) {
  await connection.rollback();
  throw error;
} finally {
  connection.release();
}
```

#### Logging
Use the logger utility for all operations:
```typescript
import { logger } from '../utils/logger';
logger.info('Operation successful');
logger.error('Operation failed', error);
```

### Testing
```bash
npm test
```

### Build for Production
```bash
npm run build
npm start
```

### Troubleshooting

**Database Connection Error**
- Check MySQL is running
- Verify DB credentials in .env
- Ensure database exists: `CREATE DATABASE fruit_ecommerce;`

**OpenAI API Error**
- Verify API key in .env
- Check OpenAI account has credits
- Ensure API is not rate-limited

**JWT Authentication Error**
- Clear browser cookies/localStorage
- Verify JWT_SECRET is consistent
- Check token expiration

### Support & Documentation
For questions or issues, refer to:
- Express.js docs: https://expressjs.com
- MySQL docs: https://dev.mysql.com
- OpenAI docs: https://platform.openai.com/docs
- PayPal docs: https://developer.paypal.com

---
**Author**: Student  
**Last Updated**: 2024
