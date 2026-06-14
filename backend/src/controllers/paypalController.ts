import { Request, Response } from 'express';
import pool from '../config/database';
import logger from '../utils/logger';
import { asyncHandler, ApiErrorHandler } from '../middleware/errorHandler';
import paypalService from '../services/paypalService';
import { OrderService } from '../services/orderService';
import { statusCodes, messages } from '../constants';
import { verifyWebhookSignature as verifySignature } from '../services/paypalService';
import { captureOrder as captureOrderApi } from '../services/paypalService';

export class PayPalController {
  static capture = asyncHandler(async (req: Request, res: Response) => {
    const { paypalOrderId, orderIdentifier } = req.body;

    if (!paypalOrderId || !orderIdentifier) {
      throw new ApiErrorHandler('paypalOrderId and orderIdentifier are required', statusCodes.BAD_REQUEST);
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const numericId = Number(orderIdentifier);
      const lookupClause = Number.isFinite(numericId)
        ? '(order_number = ? OR id = ?)'
        : 'order_number = ?';
      const params = Number.isFinite(numericId) ? [orderIdentifier, numericId] : [orderIdentifier];

      const [rows] = await connection.query(`SELECT * FROM orders WHERE ${lookupClause} LIMIT 1 FOR UPDATE`, params);
      const order = (rows as any[])[0];
      if (!order) {
        throw new ApiErrorHandler(messages.ORDER_NOT_FOUND || 'Order not found', statusCodes.NOT_FOUND);
      }

      // If PayPal is not configured (guest/mock), create a fake capture record
      let orderDetails: any = { id: paypalOrderId };
      let transactionId = paypalOrderId;
      let amount = Number(order.final_amount);

      const paypalConfigured = Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
      if (paypalConfigured) {
        // Retrieve order details from PayPal (client may have captured already)
        orderDetails = await paypalService.getOrder(String(paypalOrderId));

        // Find capture record
        let captureRecord: any = null;
        const pu = Array.isArray(orderDetails.purchase_units) ? orderDetails.purchase_units[0] : null;
        const payments = pu?.payments ?? orderDetails?.payments ?? null;
        const captures = payments?.captures ?? null;
        if (Array.isArray(captures) && captures.length > 0) captureRecord = captures[0];

        transactionId = captureRecord?.id || orderDetails?.id || paypalOrderId;
        amount = captureRecord?.amount?.value ? Number(captureRecord.amount.value) : Number(order.final_amount);
      } else {
        // mock behavior: transactionId is paypalOrderId and amount is order.final_amount
        orderDetails = { id: paypalOrderId, mock: true };
      }

      // mark order as paid and insert payment record
      await connection.query('UPDATE orders SET payment_status = ?, status = ? WHERE id = ?', ['completed', 'paid', order.id]);

      await connection.query(
        `INSERT INTO payment_records
         (order_id, user_id, payment_method, transaction_id, amount, status, response_data)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [order.id, order.user_id, 'paypal', transactionId, amount ?? order.final_amount, 'completed', JSON.stringify(orderDetails)],
      );

      await connection.commit();

      res.status(200).json({ success: true, message: 'PayPal capture recorded', data: { transactionId } });
    } catch (error) {
      await connection.rollback();
      logger.error('PayPal capture error', error);
      throw error;
    } finally {
      connection.release();
    }
  });

  static createOrder = asyncHandler(async (req: Request, res: Response) => {
    const { amount, currency = 'USD', orderIdentifier, orderData } = req.body;
    if (!amount || Number(amount) <= 0) {
      throw new ApiErrorHandler('amount is required', statusCodes.BAD_REQUEST);
    }

    // If orderData is provided (guest checkout), create a server-side order first
    let serverOrder: any = null;
    if (orderData) {
      try {
        const userId = (req as any).userId ?? 0;
        serverOrder = await OrderService.createOrder(userId, {
          items: Array.isArray(orderData.items) ? orderData.items : [],
          shippingAddress: orderData.shippingAddress,
          paymentMethod: 'paypal',
          totalAmount: Number(orderData.totalAmount ?? 0),
          shippingFee: Number(orderData.shippingFee ?? 0),
          tax: Number(orderData.tax ?? 0),
          discount: Number(orderData.discount ?? 0),
          finalAmount: Number(orderData.finalAmount ?? 0),
        });
      } catch (err) {
        logger.error('Failed to create server order for PayPal guest', err);
        // do not block PayPal order creation; continue as fallback
      }
    }

    const purchase_units: any[] = [
      {
        amount: {
          currency_code: currency,
          value: String(Number(amount).toFixed(2)),
        },
      },
    ];

    // attach custom_id/reference to help reconcile in webhook/capture
    if (serverOrder && serverOrder.orderNumber) {
      purchase_units[0].custom_id = serverOrder.orderNumber;
    }

    const created = await paypalService.createOrder(purchase_units, { brand_name: 'Fruit Shop' });

    res.status(200).json({ success: true, data: { paypal: created, order: serverOrder } });
  });

  static webhook = asyncHandler(async (req: Request, res: Response) => {
    // Verify webhook signature
    try {
      const transmissionId = String(req.headers['paypal-transmission-id'] ?? req.headers['paypal-transmission_id'] ?? '');
      const transmissionTime = String(req.headers['paypal-transmission-time'] ?? req.headers['paypal-transmission_time'] ?? '');
      const certUrl = String(req.headers['paypal-cert-url'] ?? req.headers['paypal_cert_url'] ?? '');
      const authAlgo = String(req.headers['paypal-auth-algo'] ?? req.headers['paypal_auth_algo'] ?? '');
      const transmissionSig = String(req.headers['paypal-transmission-sig'] ?? req.headers['paypal_transmission_sig'] ?? '');
      const webhookId = process.env.PAYPAL_WEBHOOK_ID || '';

      const verification = await verifySignature(transmissionId, transmissionTime, certUrl, authAlgo, transmissionSig, webhookId, req.body);
      logger.info('PayPal webhook verification', verification);

      if (verification && verification.verification_status === 'SUCCESS') {
        // handle event types (e.g., PAYMENT.CAPTURE.COMPLETED)
        const eventType = req.body.event_type;
        if (eventType === 'PAYMENT.CAPTURE.COMPLETED' || eventType === 'CHECKOUT.ORDER.APPROVED') {
          // Optionally: reconcile and update orders/payment_records based on resource
          logger.info('PayPal event processed', { eventType });
        }
      } else {
        logger.warn('PayPal webhook failed verification', { verification });
      }

      res.status(200).json({ success: true, verification });
    } catch (err) {
      logger.error('PayPal webhook handling error', err);
      res.status(500).json({ success: false });
    }
  });

  // Test helper: capture PayPal order immediately via server (calls PayPal capture API)
  static captureNow = asyncHandler(async (req: Request, res: Response) => {
    const { paypalOrderId, orderIdentifier } = req.body;
    if (!paypalOrderId || !orderIdentifier) {
      throw new ApiErrorHandler('paypalOrderId and orderIdentifier are required', statusCodes.BAD_REQUEST);
    }

    // call PayPal capture API
    const captureResp = await captureOrderApi(String(paypalOrderId));

    // reuse existing capture logic to persist
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const numericId = Number(orderIdentifier);
      const lookupClause = Number.isFinite(numericId)
        ? '(order_number = ? OR id = ?)'
        : 'order_number = ?';
      const params = Number.isFinite(numericId) ? [orderIdentifier, numericId] : [orderIdentifier];

      const [rows] = await connection.query(`SELECT * FROM orders WHERE ${lookupClause} LIMIT 1 FOR UPDATE`, params);
      const order = (rows as any[])[0];
      if (!order) {
        throw new ApiErrorHandler(messages.ORDER_NOT_FOUND || 'Order not found', statusCodes.NOT_FOUND);
      }

      // inspect capture response for transaction id and amount
      let captureRecord: any = null;
      const pu = Array.isArray(captureResp.purchase_units) ? captureResp.purchase_units[0] : null;
      const payments = pu?.payments ?? captureResp?.payments ?? null;
      const captures = payments?.captures ?? null;
      if (Array.isArray(captures) && captures.length > 0) captureRecord = captures[0];

      const transactionId = captureRecord?.id || captureResp?.id || paypalOrderId;
      const amount = captureRecord?.amount?.value ? Number(captureRecord.amount.value) : Number(order.final_amount);

      await connection.query('UPDATE orders SET payment_status = ?, status = ? WHERE id = ?', ['completed', 'paid', order.id]);

      await connection.query(
        `INSERT INTO payment_records
         (order_id, user_id, payment_method, transaction_id, amount, status, response_data)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [order.id, order.user_id, 'paypal', transactionId, amount ?? order.final_amount, 'completed', JSON.stringify(captureResp)],
      );

      await connection.commit();

      res.status(200).json({ success: true, message: 'PayPal capture (server) completed', data: { transactionId, capture: captureResp } });
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  });
}

export default PayPalController;
