import pool from '../config/database';
import logger from '../utils/logger';
import { ApiErrorHandler } from '../middleware/errorHandler';
import { messages, statusCodes } from '../constants/index';
import { ProductRecord } from './productService';
import { generateTransactionId } from '../utils/helpers';
import { WalletService } from './walletService';

type ShippingAddress = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  district: string;
};

type OrderItemInput = {
  productId: number;
  quantity: number;
};

type CreateOrderInput = {
  items: OrderItemInput[];
  shippingAddress: ShippingAddress;
  paymentMethod: 'paypal' | 'wallet' | 'cod';
  totalAmount: number;
  shippingFee: number;
  tax: number;
  discount: number;
  finalAmount: number;
  notes?: string;
};

type OrderItemRecord = {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  name: string;
  image: string | null;
  unit: string | null;
};

type OrderRecord = {
  id: string;
  orderId: number;
  userId: number;
  sellerId: number;
  orderNumber: string;
  totalAmount: number;
  shippingFee: number;
  tax: number;
  discount: number;
  finalAmount: number;
  status: 'pending' | 'paid' | 'shipping' | 'delivered' | 'cancelled' | 'returned';
  paymentMethod: 'paypal' | 'wallet' | 'cod';
  shippingAddress: ShippingAddress;
  notes?: string | null;
  createdAt: Date;
  items: Array<{
    id: number;
    productId: number;
    name: string;
    price: number;
    unit: string;
    image: string;
    quantity: number;
    stock: number;
  }>;
};

type DbOrderRow = {
  id: number;
  user_id: number;
  seller_id: number;
  order_number: string;
  total_amount: string | number;
  shipping_fee: string | number;
  tax: string | number;
  discount: string | number;
  final_amount: string | number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  payment_method: 'paypal' | 'wallet' | 'cod';
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded';
  shipping_address: string;
  notes: string | null;
  created_at: Date;
};

type PaymentRecordRow = {
  id: number;
  order_id: number;
  user_id: number;
  payment_method: string | null;
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded';
  transaction_id: string | null;
  amount: string | number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  response_data: string | null;
  created_at: Date;
  updated_at: Date;
};

const mapStatus = (status: DbOrderRow['status']): OrderRecord['status'] => {
  switch (status) {
    case 'confirmed':
      return 'paid';
    case 'shipped':
      return 'shipping';
    default:
      return status;
  }
};

const normalizeShippingAddress = (value: string): ShippingAddress => {
  try {
    return JSON.parse(value) as ShippingAddress;
  } catch {
    return {
      fullName: '',
      phone: '',
      address: value,
      city: '',
      district: '',
    };
  }
};

const mapOrder = (row: DbOrderRow, items: OrderRecord['items']): OrderRecord => ({
  id: row.order_number,
  orderId: row.id,
  userId: row.user_id,
  sellerId: row.seller_id,
  orderNumber: row.order_number,
  totalAmount: Number(row.total_amount),
  shippingFee: Number(row.shipping_fee),
  tax: Number(row.tax),
  discount: Number(row.discount),
  finalAmount: Number(row.final_amount),
  status: mapStatus(row.status),
  paymentMethod: row.payment_method,
  shippingAddress: normalizeShippingAddress(row.shipping_address),
  notes: row.notes,
  createdAt: new Date(row.created_at),
  items,
});

const loadOrderItems = async (orderId: number): Promise<OrderRecord['items']> => {
  const [rows] = await pool.query(
    `SELECT oi.id,
            oi.order_id AS orderId,
            oi.product_id AS productId,
            oi.quantity,
            oi.unit_price AS unitPrice,
            oi.total_price AS totalPrice,
            p.name,
            p.image_url AS image,
            p.unit,
            p.in_stock AS stock
     FROM order_items oi
     INNER JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?
     ORDER BY oi.id ASC`,
    [orderId],
  );

  return (rows as any[]).map((row) => ({
    id: row.id,
    productId: row.productId,
    name: row.name,
    price: Number(row.unitPrice),
    unit: row.unit || 'sp',
    image: row.image || '',
    quantity: Number(row.quantity),
    stock: Number(row.stock ?? 0),
  }));
};

const loadOrderByRow = async (row: DbOrderRow): Promise<OrderRecord> => {
  const items = await loadOrderItems(row.id);
  return mapOrder(row, items);
};

const insertPaymentRecord = async (
  connection: any,
  payload: {
    orderId: number;
    userId: number;
    paymentMethod: string;
    transactionId: string | null;
    amount: number;
    status: PaymentRecordRow['status'];
    responseData?: Record<string, unknown>;
  },
): Promise<void> => {
  await connection.query(
    `INSERT INTO payment_records
     (order_id, user_id, payment_method, transaction_id, amount, status, response_data)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      payload.orderId,
      payload.userId,
      payload.paymentMethod,
      payload.transactionId,
      payload.amount,
      payload.status,
      JSON.stringify(payload.responseData ?? {}),
    ],
  );
};

const updatePaymentRecordStatus = async (
  connection: any,
  orderId: number,
  status: PaymentRecordRow['status'],
): Promise<void> => {
  await connection.query('UPDATE payment_records SET status = ? WHERE order_id = ?', [status, orderId]);
};

const loadPaymentRecords = async (orderId: number) => {
  const [rows] = await pool.query(
    `SELECT id, order_id AS orderId, user_id AS userId, payment_method AS paymentMethod, transaction_id AS transactionId, amount, status, response_data AS responseData, created_at AS createdAt
     FROM payment_records
     WHERE order_id = ?
     ORDER BY created_at DESC`,
    [orderId],
  );

  return (rows as any[]).map((r) => ({
    id: r.id,
    orderId: r.orderId,
    userId: r.userId,
    paymentMethod: r.paymentMethod,
    transactionId: r.transactionId,
    amount: Number(r.amount),
    status: r.status,
    responseData: r.responseData ? JSON.parse(r.responseData) : null,
    createdAt: new Date(r.createdAt),
  }));
};

const buildOrderLookup = (identifier: string): { clause: string; params: Array<string | number> } => {
  const numericId = Number(identifier);

  if (Number.isFinite(numericId)) {
    return {
      clause: '(order_number = ? OR id = ?)',
      params: [identifier, numericId],
    };
  }

  return {
    clause: 'order_number = ?',
    params: [identifier],
  };
};

export class OrderService {
  static async createOrder(userId: number, input: CreateOrderInput): Promise<OrderRecord> {
    if (!input.items || input.items.length === 0) {
      throw new ApiErrorHandler('Order items are required', statusCodes.BAD_REQUEST);
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const productIds = input.items.map((item) => Number(item.productId));
      const placeholders = productIds.map(() => '?').join(',');
      const [productRows] = await connection.query(
        `SELECT p.id,
                p.seller_id AS sellerId,
                p.name,
                p.price,
                p.image_url AS image,
                p.unit,
                p.in_stock AS stock
         FROM products p
         WHERE p.id IN (${placeholders})
         FOR UPDATE`,
        productIds,
      );

      const products = (productRows as any[]).map((row) => ({
        id: Number(row.id),
        sellerId: Number(row.sellerId),
        name: row.name as string,
        price: Number(row.price),
        image: row.image as string | null,
        unit: row.unit as string | null,
        stock: Number(row.stock),
      })) as Array<Pick<ProductRecord, 'id' | 'sellerId' | 'name' | 'price' | 'image' | 'unit' | 'stock'>>;

      if (products.length !== input.items.length) {
        throw new ApiErrorHandler(messages.PRODUCT_NOT_FOUND, statusCodes.NOT_FOUND);
      }

      const sellerId = products[0].sellerId;
      if (!products.every((product) => product.sellerId === sellerId)) {
        throw new ApiErrorHandler('Please place one seller order at a time', statusCodes.BAD_REQUEST);
      }

      for (const item of input.items) {
        const product = products.find((row) => row.id === Number(item.productId));
        if (!product) {
          throw new ApiErrorHandler(messages.PRODUCT_NOT_FOUND, statusCodes.NOT_FOUND);
        }

        if (Number(item.quantity) <= 0) {
          throw new ApiErrorHandler('Quantity must be greater than zero', statusCodes.BAD_REQUEST);
        }

        if (product.stock < Number(item.quantity)) {
          throw new ApiErrorHandler(messages.STOCK_INSUFFICIENT, statusCodes.BAD_REQUEST);
        }
      }

      let computedTotal = 0;
      const normalizedItems = input.items.map((item) => {
        const product = products.find((row) => row.id === Number(item.productId));
        if (!product) {
          throw new ApiErrorHandler(messages.PRODUCT_NOT_FOUND, statusCodes.NOT_FOUND);
        }

        const quantity = Number(item.quantity);
        const unitPrice = Number(product.price);
        const lineTotal = unitPrice * quantity;
        computedTotal += lineTotal;

        return {
          productId: product.id,
          quantity,
          unitPrice,
          totalPrice: lineTotal,
        };
      });

      for (const item of normalizedItems) {
        await connection.query('UPDATE products SET in_stock = in_stock - ? WHERE id = ?', [item.quantity, item.productId]);
      }

      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      let status: DbOrderRow['status'] = 'pending';
      let paymentStatus: PaymentRecordRow['status'] = 'pending';

      if (input.paymentMethod === 'wallet') {
        status = 'confirmed';
        paymentStatus = 'completed';
      } else if (input.paymentMethod === 'cod') {
        status = 'pending';
        paymentStatus = 'pending';
      } else if (input.paymentMethod === 'paypal') {
        // PayPal requires capture confirmation from PayPal webhook/capture flow
        status = 'pending';
        paymentStatus = 'pending';
      } else {
        status = 'pending';
        paymentStatus = 'pending';
      }
      const finalAmount = Number(
        input.finalAmount ?? computedTotal + Number(input.shippingFee ?? 0) + Number(input.tax ?? 0) - Number(input.discount ?? 0),
      );

      const [result] = await connection.query(
        `INSERT INTO orders
         (user_id, seller_id, order_number, total_amount, shipping_fee, tax, discount, final_amount, status, payment_method, payment_status, shipping_address, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)` ,
        [
          userId,
          sellerId,
          orderNumber,
          computedTotal,
          Number(input.shippingFee ?? 0),
          Number(input.tax ?? 0),
          Number(input.discount ?? 0),
          finalAmount,
          status,
          input.paymentMethod,
          paymentStatus,
          JSON.stringify(input.shippingAddress),
          input.notes || null,
        ],
      );

      const orderId = (result as any).insertId as number;

      for (const item of normalizedItems) {
        await connection.query(
          'INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
          [orderId, item.productId, item.quantity, item.unitPrice, item.totalPrice],
        );
      }

      if (input.paymentMethod === 'wallet') {
        const walletTransaction = await WalletService.debitWalletInTransaction(
          connection,
          userId,
          finalAmount,
          `Thanh toán đơn hàng ${orderNumber}`,
          orderNumber,
        );

        await insertPaymentRecord(connection, {
          orderId,
          userId,
          paymentMethod: 'wallet',
          transactionId: walletTransaction.referenceId,
          amount: finalAmount,
          status: 'completed',
          responseData: {
            provider: 'wallet',
            walletTransactionId: walletTransaction.id,
            walletTransactionReference: walletTransaction.referenceId,
          },
        });
      } else {
        await insertPaymentRecord(connection, {
          orderId,
          userId,
          paymentMethod: input.paymentMethod,
          transactionId: input.paymentMethod === 'paypal' ? generateTransactionId() : null,
          amount: finalAmount,
          status: paymentStatus === 'completed' ? 'completed' : 'pending',
          responseData: {
            provider: input.paymentMethod,
            source: input.paymentMethod === 'cod' ? 'cash_on_delivery' : 'client_checkout',
          },
        });
      }

      await connection.commit();

      const [orderRows] = await pool.query(
        'SELECT * FROM orders WHERE id = ?',
        [orderId],
      );

      logger.info(`Order created: ${orderNumber} for user ${userId}`);
      return loadOrderByRow((orderRows as any[])[0] as DbOrderRow);
    } catch (error) {
      await connection.rollback();
      logger.error('Create order error:', error);
      if (error instanceof ApiErrorHandler) {
        throw error;
      }
      throw new ApiErrorHandler('Failed to create order', statusCodes.INTERNAL_ERROR);
    } finally {
      connection.release();
    }
  }

  static async getMyOrders(userId: number): Promise<OrderRecord[]> {
    const [rows] = await pool.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [userId],
    );

    const orders = rows as DbOrderRow[];
    return Promise.all(orders.map((row) => loadOrderByRow(row)));
  }

  static async getOrderByIdentifier(userId: number, identifier: string): Promise<OrderRecord> {
    const lookup = buildOrderLookup(identifier);
    const [rows] = await pool.query(
      `SELECT * FROM orders WHERE user_id = ? AND ${lookup.clause} LIMIT 1`,
      [userId, ...lookup.params],
    );

    const order = (rows as DbOrderRow[])[0];
    if (!order) {
      throw new ApiErrorHandler('Order not found', statusCodes.NOT_FOUND);
    }

    return loadOrderByRow(order);
  }

  static async getPaymentRecordsForOrder(userId: number, identifier: string) {
    const lookup = buildOrderLookup(identifier);
    const [rows] = await pool.query(`SELECT * FROM orders WHERE user_id = ? AND ${lookup.clause} LIMIT 1`, [userId, ...lookup.params]);
    const order = (rows as DbOrderRow[])[0];
    if (!order) {
      throw new ApiErrorHandler('Order not found', statusCodes.NOT_FOUND);
    }

    const payments = await loadPaymentRecords(order.id);
    return payments;
  }

  static async cancelOrder(userId: number, identifier: string): Promise<OrderRecord> {
    const connection = await pool.getConnection();
    const lookup = buildOrderLookup(identifier);

    try {
      await connection.beginTransaction();

      const [orders] = await connection.query(
        `SELECT * FROM orders WHERE user_id = ? AND ${lookup.clause} LIMIT 1 FOR UPDATE`,
        [userId, ...lookup.params],
      );

      const order = (orders as DbOrderRow[])[0];
      if (!order) {
        throw new ApiErrorHandler('Order not found', statusCodes.NOT_FOUND);
      }

      if (!['pending', 'confirmed'].includes(order.status)) {
        throw new ApiErrorHandler('Order cannot be cancelled at this stage', statusCodes.BAD_REQUEST);
      }

      const [orderItems] = await connection.query(
        'SELECT product_id AS productId, quantity FROM order_items WHERE order_id = ?',
        [order.id],
      );

      for (const item of orderItems as any[]) {
        await connection.query('UPDATE products SET in_stock = in_stock + ? WHERE id = ?', [item.quantity, item.productId]);
      }

      const shouldRefundWallet = order.payment_method === 'wallet' && order.payment_status === 'completed';
      const nextPaymentStatus = shouldRefundWallet ? 'refunded' : 'failed';

      if (shouldRefundWallet) {
        await WalletService.creditWalletInTransaction(
          connection,
          order.user_id,
          Number(order.final_amount),
          `Hoàn tiền đơn hàng ${order.order_number}`,
          order.order_number,
        );
      }

      await connection.query('UPDATE orders SET status = ?, payment_status = ? WHERE id = ?', [
        'cancelled',
        nextPaymentStatus,
        order.id,
      ]);

      await updatePaymentRecordStatus(connection, order.id, nextPaymentStatus === 'refunded' ? 'refunded' : 'failed');

      await connection.commit();

      const [updatedRows] = await pool.query('SELECT * FROM orders WHERE id = ?', [order.id]);
      return loadOrderByRow((updatedRows as DbOrderRow[])[0]);
    } catch (error) {
      await connection.rollback();
      if (error instanceof ApiErrorHandler) {
        throw error;
      }
      logger.error('Cancel order error:', error);
      throw new ApiErrorHandler('Failed to cancel order', statusCodes.INTERNAL_ERROR);
    } finally {
      connection.release();
    }
  }

  static async returnOrder(userId: number, identifier: string): Promise<OrderRecord> {
    const connection = await pool.getConnection();
    const lookup = buildOrderLookup(identifier);

    try {
      await connection.beginTransaction();

      const [orders] = await connection.query(
        `SELECT * FROM orders WHERE user_id = ? AND ${lookup.clause} LIMIT 1 FOR UPDATE`,
        [userId, ...lookup.params],
      );

      const order = (orders as DbOrderRow[])[0];
      if (!order) {
        throw new ApiErrorHandler('Order not found', statusCodes.NOT_FOUND);
      }

      if (order.status !== 'delivered') {
        throw new ApiErrorHandler('Only delivered orders can be returned', statusCodes.BAD_REQUEST);
      }

      const [orderItems] = await connection.query(
        'SELECT product_id AS productId, quantity FROM order_items WHERE order_id = ?',
        [order.id],
      );

      for (const item of orderItems as any[]) {
        await connection.query('UPDATE products SET in_stock = in_stock + ? WHERE id = ?', [item.quantity, item.productId]);
      }

      const shouldRefundWallet = order.payment_method === 'wallet' && order.payment_status === 'completed';
      if (shouldRefundWallet) {
        await WalletService.creditWalletInTransaction(
          connection,
          order.user_id,
          Number(order.final_amount),
          `Hoàn tiền đơn hàng ${order.order_number}`,
          order.order_number,
        );
      }

      await connection.query('UPDATE orders SET status = ?, payment_status = ? WHERE id = ?', [
        'returned',
        shouldRefundWallet ? 'refunded' : 'failed',
        order.id,
      ]);

      await updatePaymentRecordStatus(connection, order.id, shouldRefundWallet ? 'refunded' : 'failed');

      await connection.commit();

      const [updatedRows] = await pool.query('SELECT * FROM orders WHERE id = ?', [order.id]);
      return loadOrderByRow((updatedRows as DbOrderRow[])[0]);
    } catch (error) {
      await connection.rollback();
      if (error instanceof ApiErrorHandler) {
        throw error;
      }
      logger.error('Return order error:', error);
      throw new ApiErrorHandler('Failed to process return request', statusCodes.INTERNAL_ERROR);
    } finally {
      connection.release();
    }
  }
}
