import { body, param, query, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { isValidEmail, isValidPhone } from '../utils/helpers';
import { statusCodes, messages } from '../constants/index';

// ============ Validation Middleware ============

export const validate = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors: Record<string, string> = {};
    errors.array().forEach((error: any) => {
      formattedErrors[error.path] = error.msg;
    });

    res.status(statusCodes.BAD_REQUEST).json({
      success: false,
      message: messages.INVALID_INPUT,
      errors: formattedErrors,
    });
    return;
  }
  next();
};

// ============ Authentication Validators ============

export const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 255 })
    .withMessage('Name must be between 2 and 255 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .custom((value) => {
      if (!isValidEmail(value)) {
        throw new Error(messages.INVALID_EMAIL);
      }
      return true;
    }),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('phone')
    .optional()
    .custom((value) => {
      if (value && !isValidPhone(value)) {
        throw new Error('Invalid phone number');
      }
      return true;
    }),
  body('role')
    .optional()
    .isIn(['buyer', 'seller'])
    .withMessage('Invalid role'),
];

export const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage(messages.INVALID_EMAIL),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

export const refreshTokenValidator = [
  body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token is required'),
];

// ============ Product Validators ============

export const createProductValidator = [
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isLength({ min: 2, max: 255 })
    .withMessage('Category must be between 2 and 255 characters'),
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ min: 3, max: 255 })
    .withMessage('Product name must be between 3 and 255 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description too long'),
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ min: 0.01 })
    .withMessage('Price must be greater than 0'),
  body('unit')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Unit too long'),
  body('stock')
    .notEmpty()
    .withMessage('Stock quantity is required')
    .isInt({ min: 0 })
    .withMessage('Stock must be non-negative'),
  body('discount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Discount must be a valid number'),
  body('season')
    .optional()
    .trim(),
  body('origin')
    .optional()
    .trim(),
  body('harvestDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid harvest date'),
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
];

export const updateProductValidator = [
  param('id')
    .notEmpty()
    .withMessage('Product ID is required')
    .isInt({ min: 1 })
    .withMessage('Invalid product ID'),
  body('category')
    .optional()
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('Category must be between 2 and 255 characters'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 3, max: 255 })
    .withMessage('Product name must be between 3 and 255 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description too long'),
  body('price')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Price must be greater than 0'),
  body('unit')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Unit too long'),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be non-negative'),
  body('discount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Discount must be a valid number'),
  body('origin')
    .optional()
    .trim(),
  body('harvestDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid harvest date'),
];

export const getProductValidator = [
  param('id')
    .notEmpty()
    .withMessage('Product ID is required')
    .isInt({ min: 1 })
    .withMessage('Invalid product ID'),
];

// ============ Cart Validators ============

export const addToCartValidator = [
  body('product_id')
    .notEmpty()
    .withMessage('Product ID is required')
    .isInt({ min: 1 })
    .withMessage('Invalid product ID'),
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
];

export const updateCartItemValidator = [
  param('itemId')
    .notEmpty()
    .withMessage('Item ID is required')
    .isInt({ min: 1 })
    .withMessage('Invalid item ID'),
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
];

// ============ Order Validators ============

export const createOrderValidator = [
  body('address_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Invalid address ID'),
  body('payment_method')
    .notEmpty()
    .withMessage('Payment method is required')
    .isIn(['paypal', 'wallet', 'bank_transfer'])
    .withMessage('Invalid payment method'),
  body('voucher_code')
    .optional()
    .trim(),
];

// ============ Review Validators ============

export const createReviewValidator = [
  body('product_id')
    .notEmpty()
    .withMessage('Product ID is required')
    .isInt({ min: 1 })
    .withMessage('Invalid product ID'),
  body('order_id')
    .notEmpty()
    .withMessage('Order ID is required')
    .isInt({ min: 1 })
    .withMessage('Invalid order ID'),
  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Comment too long'),
];

// ============ Pagination Validators ============

export const paginationValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Search text too long'),
];

// ============ User Profile Validators ============

export const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('Name must be between 2 and 255 characters'),
  body('phone')
    .optional()
    .custom((value) => {
      if (value && !isValidPhone(value)) {
        throw new Error('Invalid phone number');
      }
      return true;
    }),
];

export const changePasswordValidator = [
  body('current_password')
    .notEmpty()
    .withMessage('Current password is required'),
  body('new_password')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
];
