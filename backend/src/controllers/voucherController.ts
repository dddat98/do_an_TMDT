import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { statusCodes } from '../constants/index';
import { VoucherService } from '../services/voucherService';

export class VoucherController {
  static getActiveVouchers = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const subtotal = req.query.subtotal ? Number(req.query.subtotal) : undefined;
    const vouchers = await VoucherService.getActiveVouchers(subtotal);
    res.status(statusCodes.OK).json({ success: true, message: 'Vouchers retrieved successfully', data: vouchers });
  });

  static validateVoucher = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const code = String(req.body.code || '');
    const subtotal = Number(req.body.subtotal ?? 0);
    const shippingFee = Number(req.body.shippingFee ?? 0);
    const result = await VoucherService.validateVoucher(code, subtotal, shippingFee);
    res.status(statusCodes.OK).json({ success: true, message: 'Voucher validated successfully', data: result });
  });
}
