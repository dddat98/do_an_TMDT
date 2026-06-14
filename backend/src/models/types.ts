// Type definitions for API responses
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string>;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// User types
export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
  phone?: string;
  avatar?: string;
  role: 'buyer' | 'seller' | 'admin';
  status: 'active' | 'inactive' | 'suspended';
  created_at: Date;
  updated_at: Date;
}

export interface JWTPayload {
  userId: number;
  email: string;
  role: string;
}

// Product types
export interface Product {
  id: number;
  seller_id: number;
  category_id: number;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  unit?: string;
  in_stock: number;
  status: 'active' | 'inactive' | 'discontinued';
  rating: number;
  total_reviews: number;
  season?: string;
  origin?: string;
  created_at: Date;
  updated_at: Date;
}

// Order types
export interface Order {
  id: number;
  user_id: number;
  seller_id: number;
  order_number: string;
  total_amount: number;
  shipping_fee: number;
  tax: number;
  discount: number;
  final_amount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  payment_method?: string;
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded';
  shipping_address: string;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
}

// Review types
export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  order_id?: number;
  rating: number;
  comment?: string;
  image_url?: string;
  helpful_count: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: Date;
  updated_at: Date;
}

// Wallet types
export interface Wallet {
  id: number;
  user_id: number;
  balance: number;
  created_at: Date;
  updated_at: Date;
}

export interface WalletTransaction {
  id: number;
  wallet_id: number;
  transaction_type: 'topup' | 'payment' | 'refund' | 'withdrawal';
  amount: number;
  balance_before?: number;
  balance_after?: number;
  description?: string;
  reference_id?: string;
  status: 'pending' | 'completed' | 'failed';
  created_at: Date;
}

// Cart types
export interface CartItem {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  added_at: Date;
  product?: Product; // Populated from JOIN
}

// Pagination
export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
