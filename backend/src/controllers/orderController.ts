import { Request, Response } from 'express';
import { asyncHandler, ApiErrorHandler } from '../middleware/errorHandler';
import { messages, statusCodes } from '../constants/index';
import { OrderService } from '../services/orderService';

export class OrderController {
  static createOrder = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);

    const order = await OrderService.createOrder(req.userId, {
      items: Array.isArray(req.body.items) ? req.body.items : [],
      shippingAddress: req.body.shippingAddress,
      paymentMethod: req.body.paymentMethod,
      totalAmount: Number(req.body.totalAmount ?? 0),
      shippingFee: Number(req.body.shippingFee ?? 0),
      tax: Number(req.body.tax ?? 0),
      discount: Number(req.body.discount ?? 0),
      finalAmount: Number(req.body.finalAmount ?? 0),
      notes: req.body.notes,
    });

    res.status(statusCodes.CREATED).json({ success: true, message: 'Order created successfully', data: order });
  });

  static getMyOrders = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);

    const orders = await OrderService.getMyOrders(req.userId);
    res.status(statusCodes.OK).json({ success: true, message: 'Orders retrieved successfully', data: orders });
  });

  static getOrderById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);

    const order = await OrderService.getOrderByIdentifier(req.userId, req.params.id);
    res.status(statusCodes.OK).json({ success: true, message: 'Order retrieved successfully', data: order });
  });

  static getPayments = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);

    const payments = await OrderService.getPaymentRecordsForOrder(req.userId, req.params.id);
    res.status(statusCodes.OK).json({ success: true, message: 'Payment records retrieved', data: payments });
  });

  static cancelOrder = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);

    const order = await OrderService.cancelOrder(req.userId, req.params.id);
    res.status(statusCodes.OK).json({ success: true, message: 'Order cancelled successfully', data: order });
  });

  static returnOrder = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);

    const order = await OrderService.returnOrder(req.userId, req.params.id);
    res.status(statusCodes.OK).json({ success: true, message: 'Order return requested successfully', data: order });
  });
}
