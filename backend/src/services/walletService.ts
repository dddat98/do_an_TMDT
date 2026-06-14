import type { PoolConnection } from 'mysql2/promise';
import pool from '../config/database';
import logger from '../utils/logger';
import { ApiErrorHandler } from '../middleware/errorHandler';
import { messages, statusCodes } from '../constants/index';
import { generateTransactionId } from '../utils/helpers';

type WalletRow = {
  id: number;
  user_id: number;
  balance: string | number;
  created_at: Date;
  updated_at: Date;
};

type WalletTransactionRow = {
  id: number;
  wallet_id: number;
  transaction_type: 'topup' | 'payment' | 'refund' | 'withdrawal';
  amount: string | number;
  balance_before: string | number | null;
  balance_after: string | number | null;
  description: string | null;
  reference_id: string | null;
  status: 'pending' | 'completed' | 'failed';
  created_at: Date;
};

export type WalletTransactionRecord = {
  id: number;
  walletId: number;
  type: 'topup' | 'payment' | 'refund' | 'withdrawal';
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string;
  referenceId: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
};

export type WalletRecord = {
  id: number;
  userId: number;
  balance: number;
  createdAt: Date;
  updatedAt: Date;
  transactions: WalletTransactionRecord[];
};

type WalletMutation = {
  type: WalletTransactionRecord['type'];
  amount: number;
  description: string;
  referenceId?: string;
  status?: WalletTransactionRecord['status'];
};

const mapWallet = (row: WalletRow, transactions: WalletTransactionRecord[] = []): WalletRecord => ({
  id: row.id,
  userId: row.user_id,
  balance: Number(row.balance),
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
  transactions,
});

const mapTransaction = (row: WalletTransactionRow): WalletTransactionRecord => ({
  id: row.id,
  walletId: row.wallet_id,
  type: row.transaction_type,
  amount: Number(row.amount),
  balanceBefore: Number(row.balance_before ?? 0),
  balanceAfter: Number(row.balance_after ?? 0),
  description: row.description || '',
  referenceId: row.reference_id || '',
  status: row.status,
  createdAt: new Date(row.created_at),
});

const ensureWallet = async (connection: PoolConnection, userId: number): Promise<WalletRow> => {
  await connection.query('INSERT IGNORE INTO wallets (user_id, balance) VALUES (?, 0)', [userId]);

  const [rows] = await connection.query('SELECT * FROM wallets WHERE user_id = ? FOR UPDATE', [userId]);
  const wallet = (rows as WalletRow[])[0];

  if (!wallet) {
    throw new ApiErrorHandler('Wallet not found', statusCodes.NOT_FOUND);
  }

  return wallet;
};

const loadTransactions = async (connection: PoolConnection, walletId: number, limit = 50): Promise<WalletTransactionRecord[]> => {
  const [rows] = await connection.query(
    `SELECT *
     FROM wallet_transactions
     WHERE wallet_id = ?
     ORDER BY created_at DESC, id DESC
     LIMIT ?`,
    [walletId, limit],
  );

  return (rows as WalletTransactionRow[]).map(mapTransaction);
};

const applyMutation = async (
  connection: PoolConnection,
  userId: number,
  mutation: WalletMutation,
): Promise<WalletRecord> => {
  if (!Number.isFinite(mutation.amount) || mutation.amount <= 0) {
    throw new ApiErrorHandler('Amount must be greater than zero', statusCodes.BAD_REQUEST);
  }

  const wallet = await ensureWallet(connection, userId);
  const balanceBefore = Number(wallet.balance);
  const delta = mutation.type === 'topup' || mutation.type === 'refund' ? mutation.amount : -mutation.amount;

  if ((mutation.type === 'payment' || mutation.type === 'withdrawal') && balanceBefore < mutation.amount) {
    throw new ApiErrorHandler('Insufficient wallet balance', statusCodes.BAD_REQUEST);
  }

  const balanceAfter = Math.max(0, balanceBefore + delta);
  const referenceId = mutation.referenceId || generateTransactionId();
  const status = mutation.status || 'completed';

  await connection.query('UPDATE wallets SET balance = ? WHERE id = ?', [balanceAfter, wallet.id]);
  await connection.query(
    `INSERT INTO wallet_transactions
     (wallet_id, transaction_type, amount, balance_before, balance_after, description, reference_id, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [wallet.id, mutation.type, mutation.amount, balanceBefore, balanceAfter, mutation.description, referenceId, status],
  );

  const transactions = await loadTransactions(connection, wallet.id);
  return {
    ...mapWallet({ ...wallet, balance: balanceAfter }, transactions),
  };
};

export class WalletService {
  static async getWallet(userId: number): Promise<WalletRecord> {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const wallet = await ensureWallet(connection, userId);
      const transactions = await loadTransactions(connection, wallet.id);
      await connection.commit();
      return mapWallet(wallet, transactions);
    } catch (error) {
      await connection.rollback();
      logger.error('Get wallet error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  static async getTransactions(userId: number, limit = 50): Promise<WalletTransactionRecord[]> {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const wallet = await ensureWallet(connection, userId);
      const transactions = await loadTransactions(connection, wallet.id, limit);
      await connection.commit();
      return transactions;
    } catch (error) {
      await connection.rollback();
      logger.error('Get wallet transactions error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  static async topUpWallet(userId: number, amount: number, description = 'Nạp tiền vào ví', referenceId?: string): Promise<WalletRecord> {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const wallet = await applyMutation(connection, userId, {
        type: 'topup',
        amount,
        description,
        referenceId,
      });
      await connection.commit();
      return wallet;
    } catch (error) {
      await connection.rollback();
      logger.error('Top up wallet error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  static async debitWallet(userId: number, amount: number, description: string, referenceId?: string): Promise<WalletRecord> {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const wallet = await applyMutation(connection, userId, {
        type: 'payment',
        amount,
        description,
        referenceId,
      });
      await connection.commit();
      return wallet;
    } catch (error) {
      await connection.rollback();
      logger.error('Debit wallet error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  static async creditWallet(userId: number, amount: number, description: string, referenceId?: string): Promise<WalletRecord> {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const wallet = await applyMutation(connection, userId, {
        type: 'refund',
        amount,
        description,
        referenceId,
      });
      await connection.commit();
      return wallet;
    } catch (error) {
      await connection.rollback();
      logger.error('Credit wallet error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  static async withdrawWallet(userId: number, amount: number, description = 'Rút tiền từ ví', referenceId?: string): Promise<WalletRecord> {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const wallet = await applyMutation(connection, userId, {
        type: 'withdrawal',
        amount,
        description,
        referenceId,
      });
      await connection.commit();
      return wallet;
    } catch (error) {
      await connection.rollback();
      logger.error('Withdraw wallet error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  static async debitWalletInTransaction(
    connection: PoolConnection,
    userId: number,
    amount: number,
    description: string,
    referenceId?: string,
  ): Promise<WalletTransactionRecord> {
    const wallet = await ensureWallet(connection, userId);
    const balanceBefore = Number(wallet.balance);

    if (balanceBefore < amount) {
      throw new ApiErrorHandler('Insufficient wallet balance', statusCodes.BAD_REQUEST);
    }

    const balanceAfter = balanceBefore - amount;
    const transactionId = referenceId || generateTransactionId();

    await connection.query('UPDATE wallets SET balance = ? WHERE id = ?', [balanceAfter, wallet.id]);
    await connection.query(
      `INSERT INTO wallet_transactions
       (wallet_id, transaction_type, amount, balance_before, balance_after, description, reference_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [wallet.id, 'payment', amount, balanceBefore, balanceAfter, description, transactionId, 'completed'],
    );

    const [rows] = await connection.query(
      'SELECT * FROM wallet_transactions WHERE wallet_id = ? AND reference_id = ? ORDER BY id DESC LIMIT 1',
      [wallet.id, transactionId],
    );

    const transaction = (rows as WalletTransactionRow[])[0];
    if (!transaction) {
      throw new ApiErrorHandler('Failed to record wallet payment', statusCodes.INTERNAL_ERROR);
    }

    return mapTransaction(transaction);
  }

  static async creditWalletInTransaction(
    connection: PoolConnection,
    userId: number,
    amount: number,
    description: string,
    referenceId?: string,
  ): Promise<WalletTransactionRecord> {
    const wallet = await ensureWallet(connection, userId);
    const balanceBefore = Number(wallet.balance);
    const balanceAfter = balanceBefore + amount;
    const transactionId = referenceId || generateTransactionId();

    await connection.query('UPDATE wallets SET balance = ? WHERE id = ?', [balanceAfter, wallet.id]);
    await connection.query(
      `INSERT INTO wallet_transactions
       (wallet_id, transaction_type, amount, balance_before, balance_after, description, reference_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [wallet.id, 'refund', amount, balanceBefore, balanceAfter, description, transactionId, 'completed'],
    );

    const [rows] = await connection.query(
      'SELECT * FROM wallet_transactions WHERE wallet_id = ? AND reference_id = ? ORDER BY id DESC LIMIT 1',
      [wallet.id, transactionId],
    );

    const transaction = (rows as WalletTransactionRow[])[0];
    if (!transaction) {
      throw new ApiErrorHandler('Failed to record wallet refund', statusCodes.INTERNAL_ERROR);
    }

    return mapTransaction(transaction);
  }
}

export default WalletService;