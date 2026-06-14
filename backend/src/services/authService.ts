import pool from '../config/database';
import {
  hashPassword,
  comparePassword,
  generateToken,
  generateRefreshToken,
} from '../utils/helpers';
import { ApiErrorHandler } from '../middleware/errorHandler';
import { messages, statusCodes } from '../constants/index';
import logger from '../utils/logger';
import { User } from '../models/types';

export class AuthService {
  // Register new user
  static async register(
    name: string,
    email: string,
    password: string,
    phone: string | undefined,
    role: string = 'buyer',
  ): Promise<User> {
    const connection = await pool.getConnection();

    try {
      // Check if email already exists
      const [existingUser] = await connection.query(
        'SELECT id FROM users WHERE email = ?',
        [email],
      );

      if ((existingUser as any[]).length > 0) {
        throw new ApiErrorHandler(
          messages.EMAIL_EXISTS,
          statusCodes.CONFLICT,
        );
      }

      // Hash password
      const hashedPassword = await hashPassword(password);

      // Insert user
      const [result] = await connection.query(
        'INSERT INTO users (name, email, password, phone, role, status) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, hashedPassword, phone || null, role, 'active'],
      );

      const userId = (result as any).insertId;

      // If seller, create seller_info record
      if (role === 'seller') {
        await connection.query(
          'INSERT INTO seller_info (user_id) VALUES (?)',
          [userId],
        );
      }

      // Create wallet for buyer
      if (role === 'buyer' || role === 'seller') {
        await connection.query(
          'INSERT INTO wallets (user_id, balance) VALUES (?, ?)',
          [userId, 0],
        );
      }

      logger.info(`New user registered: ${email} with role: ${role}`);

      // Return user data (without password)
      const [users] = await connection.query(
        'SELECT id, name, email, phone, role, status, created_at, updated_at FROM users WHERE id = ?',
        [userId],
      );

      return (users as User[])[0];
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  // Login user
  static async login(
    email: string,
    password: string,
  ): Promise<{
    user: User;
    accessToken: string;
    refreshToken: string;
  }> {
    try {
      // Find user by email
      const [users] = await pool.query(
        'SELECT * FROM users WHERE email = ?',
        [email],
      );

      if ((users as any[]).length === 0) {
        throw new ApiErrorHandler(
          messages.USER_NOT_FOUND,
          statusCodes.NOT_FOUND,
        );
      }

      const user = (users as any[])[0];

      // Check if user is active
      if (user.status !== 'active') {
        throw new ApiErrorHandler(
          'User account is not active',
          statusCodes.FORBIDDEN,
        );
      }

      // Verify password
      const isPasswordValid = await comparePassword(password, user.password);

      if (!isPasswordValid) {
        logger.warn(`Failed login attempt for user: ${email}`);
        throw new ApiErrorHandler(
          'Invalid email or password',
          statusCodes.UNAUTHORIZED,
        );
      }

      // Generate tokens
      const accessToken = generateToken(user.id, user.email, user.role);
      const refreshToken = generateRefreshToken(user.id);

      logger.info(`User logged in: ${email}`);

      // Return user data (without password) and tokens
      const userWithoutPassword = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        created_at: user.created_at,
        updated_at: user.updated_at,
      };

      return {
        user: userWithoutPassword as User,
        accessToken,
        refreshToken,
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  // Get user by ID
  static async getUserById(userId: number): Promise<User> {
    try {
      const [users] = await pool.query(
        'SELECT id, name, email, phone, avatar, role, status, created_at, updated_at FROM users WHERE id = ?',
        [userId],
      );

      if ((users as any[]).length === 0) {
        throw new ApiErrorHandler(
          messages.USER_NOT_FOUND,
          statusCodes.NOT_FOUND,
        );
      }

      return (users as User[])[0];
    } catch (error) {
      logger.error('Get user error:', error);
      throw error;
    }
  }

  // Update user profile
  static async updateProfile(
    userId: number,
    updateData: Partial<User>,
  ): Promise<User> {
    const connection = await pool.getConnection();

    try {
      const allowedFields = ['name', 'phone', 'avatar'];
      const updates: string[] = [];
      const values: any[] = [];

      for (const [key, value] of Object.entries(updateData)) {
        if (allowedFields.includes(key)) {
          updates.push(`${key} = ?`);
          values.push(value);
        }
      }

      if (updates.length === 0) {
        return this.getUserById(userId);
      }

      values.push(userId);

      await connection.query(
        `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
        values,
      );

      logger.info(`User profile updated: ${userId}`);

      return this.getUserById(userId);
    } catch (error) {
      logger.error('Update profile error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  // Change password
  static async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const connection = await pool.getConnection();

    try {
      // Get user
      const [users] = await connection.query(
        'SELECT password FROM users WHERE id = ?',
        [userId],
      );

      if ((users as any[]).length === 0) {
        throw new ApiErrorHandler(
          messages.USER_NOT_FOUND,
          statusCodes.NOT_FOUND,
        );
      }

      const user = (users as any[])[0];

      // Verify current password
      const isPasswordValid = await comparePassword(
        currentPassword,
        user.password,
      );

      if (!isPasswordValid) {
        throw new ApiErrorHandler(
          'Current password is incorrect',
          statusCodes.UNAUTHORIZED,
        );
      }

      // Hash new password
      const hashedPassword = await hashPassword(newPassword);

      // Update password
      await connection.query('UPDATE users SET password = ? WHERE id = ?', [
        hashedPassword,
        userId,
      ]);

      logger.info(`Password changed for user: ${userId}`);
    } catch (error) {
      logger.error('Change password error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }
}
