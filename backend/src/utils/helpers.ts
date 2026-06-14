import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config/index';
import { JWTPayload } from '../models/types';

// ============ Password Hashing ============

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const comparePassword = async (
  password: string,
  hashedPassword: string,
): Promise<boolean> => {
  return bcrypt.compare(password, hashedPassword);
};

// ============ JWT Token Management ============

export const generateToken = (
  userId: number,
  email: string,
  role: string,
): string => {
  const payload: JWTPayload = {
    userId,
    email,
    role,
  };

  return jwt.sign(payload, config.jwt.secret as string, {
    expiresIn: config.jwt.expire as SignOptions['expiresIn'],
  });
};

export const generateRefreshToken = (userId: number): string => {
  return jwt.sign({ userId }, config.jwt.refreshSecret as string, {
    expiresIn: config.jwt.refreshExpire as SignOptions['expiresIn'],
  });
};

export const verifyToken = (token: string): JWTPayload => {
  return jwt.verify(token, config.jwt.secret as string) as JWTPayload;
};

export const verifyRefreshToken = (token: string): { userId: number } => {
  return jwt.verify(token, config.jwt.refreshSecret as string) as {
    userId: number;
  };
};

// ============ ID Generation ============

export const generateOrderNumber = (): string => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 9);
  return `ORD-${timestamp}-${random}`.toUpperCase();
};

export const generateTransactionId = (): string => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 9);
  return `TXN-${timestamp}-${random}`.toUpperCase();
};

// ============ String Utilities ============

export const generateRandomCode = (length: number = 8): string => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const sanitizeString = (text: string): string => {
  return text.trim().replace(/[<>]/g, '');
};

// ============ Array & Object Utilities ============

export const paginate = (
  page: number = 1,
  limit: number = 10,
): { offset: number; limit: number } => {
  const validPage = Math.max(1, page);
  const validLimit = Math.max(1, Math.min(limit, 100)); // Max 100 items per page
  return {
    offset: (validPage - 1) * validLimit,
    limit: validLimit,
  };
};

export const calculatePages = (total: number, limit: number): number => {
  return Math.ceil(total / limit);
};

// ============ Price Calculation ============

export const calculateTax = (amount: number, taxRate: number): number => {
  return parseFloat((amount * taxRate).toFixed(2));
};

export const calculateDiscount = (
  amount: number,
  discountType: 'percentage' | 'fixed',
  discountValue: number,
): number => {
  if (discountType === 'percentage') {
    return parseFloat(((amount * discountValue) / 100).toFixed(2));
  }
  return Math.min(discountValue, amount);
};

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);
};

// ============ Date Utilities ============

export const isExpired = (expiryDate: Date | string): boolean => {
  const expiry = new Date(expiryDate);
  return expiry < new Date();
};

export const getFormattedDate = (date: Date): string => {
  return date.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

// ============ Validation Utilities ============

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^(\+84|0)[0-9]{8,9}$/;
  return phoneRegex.test(phone);
};

export const isValidURL = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};
