export type UserRole = "buyer" | "seller" | "admin";

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Buyer extends User {
  role: "buyer";
  shippingAddress?: string;
  loyaltyPoints?: number;
}

export interface Seller extends User {
  role: "seller";
  shopName: string;
  shopSlug: string;
  verified: boolean;
  warehouseLocation?: {
    latitude: number;
    longitude: number;
  };
}

export interface Admin extends User {
  role: "admin";
  permissions: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: Exclude<UserRole, "admin">;
  phone?: string;
}

export interface AuthContextType {
  user: Buyer | Seller | Admin | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => void;
  setUser: (user: Buyer | Seller | Admin | null) => void;
}

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  price: number;
  unit: string;
  image: string;
  quantity: number;
  stock: number;
}

export interface Cart {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  unit: string;
  image: string;
  images?: string[];
  description: string;
  stock: number;
  rating: number;
  reviewCount: number;
  category: string;
  sellerId: number;
  sellerName?: string;
  discount?: number;
  origin?: string;
  harvestDate?: string;
}

export interface BackendProduct extends Product {}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  district: string;
}

export interface OrderItem extends CartItem {}

export interface Order {
  id?: string;
  orderId?: string | number;
  userId: number;
  items: OrderItem[];
  totalAmount: number;
  shippingFee: number;
  tax: number;
  discount: number;
  finalAmount: number;
  status: "pending" | "paid" | "shipping" | "delivered" | "cancelled" | "returned";
  paymentMethod: "paypal" | "wallet" | "cod" | "qr";
  shippingAddress: ShippingAddress;
  createdAt: Date;
  returnStatus?: "none" | "requesting" | "approved" | "shipped_back" | "refunded";
  returnReason?: string;
  returnRequestDate?: Date;
  returnApprovedDate?: Date;
  deliveryDate?: Date;
}

export interface Transaction {
  id: string;
  type: "deposit" | "payment" | "refund" | "withdraw" | "topup";
  amount: number;
  description: string;
  createdAt: Date;
}

export interface Wallet {
  balance: number;
  transactions: Transaction[];
}

export interface Voucher {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  expiryDate: Date;
  quantity: number;
  usedCount: number;
}

export interface Review {
  id: string;
  productId: number;
  userId: number;
  userName: string;
  rating: number;
  comment: string;
  images?: string[];
  createdAt: Date;
}

export interface ShippingCalculation {
  distance: number;
  fee: number;
}

export interface ReturnInfo {
  orderId: string;
  returnStatus: "none" | "requesting" | "approved" | "shipped_back" | "refunded";
  returnReason?: string;
  returnRequestDate?: Date;
  returnApprovedDate?: Date;
  estimatedRefundDate?: Date;
  refundAmount?: number;
}
