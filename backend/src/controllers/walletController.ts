import { Request, Response } from 'express';
import { asyncHandler, ApiErrorHandler } from '../middleware/errorHandler';
import { messages, statusCodes } from '../constants/index';
import { WalletService } from '../services/walletService';

export class WalletController {
  static getMyWallet = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);

    const wallet = await WalletService.getWallet(req.userId);
    res.status(statusCodes.OK).json({ success: true, message: 'Wallet retrieved successfully', data: wallet });
  });

  static getTransactions = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);

    const limit = Math.min(Number(req.query.limit ?? 50), 100);
    const transactions = await WalletService.getTransactions(req.userId, Number.isFinite(limit) ? limit : 50);
    res.status(statusCodes.OK).json({ success: true, message: 'Wallet transactions retrieved successfully', data: transactions });
  });

  static topUp = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);

    const amount = Number(req.body.amount ?? 0);
    const description = String(req.body.description || 'Nạp tiền vào ví');
    const referenceId = req.body.referenceId ? String(req.body.referenceId) : undefined;

    const wallet = await WalletService.topUpWallet(req.userId, amount, description, referenceId);
    res.status(statusCodes.OK).json({ success: true, message: 'Wallet topped up successfully', data: wallet });
  });

  static withdraw = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);

    const amount = Number(req.body.amount ?? 0);
    const description = String(req.body.description || 'Rút tiền từ ví');
    const referenceId = req.body.referenceId ? String(req.body.referenceId) : undefined;

    const wallet = await WalletService.withdrawWallet(req.userId, amount, description, referenceId);
    res.status(statusCodes.OK).json({ success: true, message: 'Wallet withdrawal successful', data: wallet });
  });
}