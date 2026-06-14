// User roles
export enum UserRole {
  BUYER = 'buyer',
  SELLER = 'seller',
  ADMIN = 'admin',
}

// User status
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

// Order status
export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  RETURNED = 'returned',
}

// Payment status
export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

// Product category
export enum ProductCategory {
  SEASONAL = 'seasonal',
  TROPICAL = 'tropical',
  CITRUS = 'citrus',
  BERRIES = 'berries',
  STONE_FRUIT = 'stone_fruit',
  MELONS = 'melons',
}

// Voucher type
export enum VoucherType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}

// Messages
export const messages = {
  // Success
  SUCCESS: 'Operation successful',
  USER_CREATED: 'User created successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  PRODUCT_CREATED: 'Product created successfully',
  ORDER_CREATED: 'Order created successfully',
  PAYMENT_COMPLETED: 'Payment completed successfully',

  // Errors
  INVALID_EMAIL: 'Invalid email format',
  EMAIL_EXISTS: 'Email already exists',
  PASSWORD_MISMATCH: 'Password does not match',
  USER_NOT_FOUND: 'User not found',
  PRODUCT_NOT_FOUND: 'Product not found',
  ORDER_NOT_FOUND: 'Order not found',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Forbidden',
  INVALID_TOKEN: 'Invalid token',
  TOKEN_EXPIRED: 'Token expired',
  INTERNAL_ERROR: 'Internal server error',
  INVALID_INPUT: 'Invalid input',
  STOCK_INSUFFICIENT: 'Insufficient stock',
  INVALID_VOUCHER: 'Invalid or expired voucher',
};

// HTTP Status Codes
export const statusCodes = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
};

// Commission rates
export const commissionRates = {
  SELLER_COMMISSION: 0.05, // 5% commission on each order
  PLATFORM_TAX: 0.1, // 10% tax
};

// Pagination
export const pagination = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};
