import pool from '../config/database';
import { ApiErrorHandler } from '../middleware/errorHandler';
import { statusCodes } from '../constants/index';

type DbVoucherRow = {
  id: number;
  code: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: string | number;
  max_discount: string | number | null;
  min_order: string | number;
  max_uses: number;
  current_uses: number;
  expiry_date: Date | null;
  status: 'active' | 'inactive' | 'expired';
  created_by: number | null;
};

export type VoucherRecord = {
  id: number;
  code: string;
  description: string | null;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxDiscount: number | null;
  minOrderAmount: number;
  quantity: number;
  usedCount: number;
  expiryDate: Date | null;
  status: 'active' | 'inactive' | 'expired';
};

export type VoucherValidation = {
  voucher: VoucherRecord;
  discountAmount: number;
  finalTotal: number;
};

const mapVoucher = (row: DbVoucherRow): VoucherRecord => ({
  id: row.id,
  code: row.code,
  description: row.description,
  discountType: row.discount_type,
  discountValue: Number(row.discount_value),
  maxDiscount: row.max_discount === null ? null : Number(row.max_discount),
  minOrderAmount: Number(row.min_order),
  quantity: Number(row.max_uses),
  usedCount: Number(row.current_uses),
  expiryDate: row.expiry_date,
  status: row.status,
});

const calculateDiscount = (voucher: VoucherRecord, subtotal: number): number => {
  if (voucher.discountType === 'percentage') {
    const rawDiscount = Math.round((subtotal * voucher.discountValue) / 100);
    return typeof voucher.maxDiscount === 'number' ? Math.min(rawDiscount, voucher.maxDiscount) : rawDiscount;
  }

  return Math.min(voucher.discountValue, subtotal);
};

const validateVoucherState = (voucher: VoucherRecord, subtotal: number): void => {
  const now = new Date();

  if (voucher.status !== 'active') {
    throw new ApiErrorHandler('Voucher is not active', statusCodes.BAD_REQUEST);
  }

  if (voucher.expiryDate && voucher.expiryDate.getTime() < now.getTime()) {
    throw new ApiErrorHandler('Voucher has expired', statusCodes.BAD_REQUEST);
  }

  if (voucher.usedCount >= voucher.quantity) {
    throw new ApiErrorHandler('Voucher is out of uses', statusCodes.BAD_REQUEST);
  }

  if (subtotal < voucher.minOrderAmount) {
    throw new ApiErrorHandler('Order does not meet the minimum amount', statusCodes.BAD_REQUEST);
  }
};

export class VoucherService {
  static async getActiveVouchers(subtotal?: number): Promise<VoucherRecord[]> {
    const [rows] = await pool.query(
      `SELECT id, code, description, discount_type, discount_value, max_discount, min_order, max_uses, current_uses, expiry_date, status, created_by
       FROM vouchers
       WHERE status = 'active'
       ORDER BY id DESC`,
    );

    const vouchers = (rows as DbVoucherRow[]).map(mapVoucher).filter((voucher) => {
      if (subtotal === undefined) return true;
      try {
        validateVoucherState(voucher, subtotal);
        return true;
      } catch {
        return false;
      }
    });

    return vouchers;
  }

  static async validateVoucher(code: string, subtotal: number, shippingFee = 0): Promise<VoucherValidation> {
    const [rows] = await pool.query(
      `SELECT id, code, description, discount_type, discount_value, max_discount, min_order, max_uses, current_uses, expiry_date, status, created_by
       FROM vouchers
       WHERE LOWER(code) = LOWER(?)
       LIMIT 1`,
      [code],
    );

    const row = (rows as DbVoucherRow[])[0];
    if (!row) {
      throw new ApiErrorHandler('Voucher not found', statusCodes.NOT_FOUND);
    }

    const voucher = mapVoucher(row);
    validateVoucherState(voucher, subtotal);

    const discountAmount = calculateDiscount(voucher, subtotal + shippingFee);
    const finalTotal = Math.max(0, subtotal + shippingFee - discountAmount);

    return { voucher, discountAmount, finalTotal };
  }
}
