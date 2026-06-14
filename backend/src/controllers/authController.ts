import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { asyncHandler, ApiErrorHandler } from '../middleware/errorHandler';
import { messages, statusCodes } from '../constants/index';
import logger from '../utils/logger';

export class AuthController {
  // Register endpoint
  static register = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { name, email, password, phone, role } = req.body;

      const user = await AuthService.register(name, email, password, phone, role);

      res.status(statusCodes.CREATED).json({
        success: true,
        message: messages.USER_CREATED,
        data: user,
      });
    },
  );

  // Login endpoint
  static login = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      const { email, password } = req.body;

      const { user, accessToken, refreshToken } = await AuthService.login(
        email,
        password,
      );

      // Set refresh token in httpOnly cookie
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });

      res.status(statusCodes.OK).json({
        success: true,
        message: messages.LOGIN_SUCCESS,
        data: {
          user,
          accessToken,
        },
      });
    },
  );

  // Logout endpoint
  static logout = asyncHandler(
    async (_req: Request, res: Response): Promise<void> => {
      res.clearCookie('refreshToken');

      res.status(statusCodes.OK).json({
        success: true,
        message: messages.LOGOUT_SUCCESS,
      });
    },
  );

  // Get profile endpoint
  static getProfile = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      if (!req.userId) {
        throw new ApiErrorHandler(
          messages.UNAUTHORIZED,
          statusCodes.UNAUTHORIZED,
        );
      }

      const user = await AuthService.getUserById(req.userId);

      res.status(statusCodes.OK).json({
        success: true,
        message: 'Profile retrieved successfully',
        data: user,
      });
    },
  );

  // Update profile endpoint
  static updateProfile = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      if (!req.userId) {
        throw new ApiErrorHandler(
          messages.UNAUTHORIZED,
          statusCodes.UNAUTHORIZED,
        );
      }

      const { name, phone, avatar } = req.body;

      const user = await AuthService.updateProfile(req.userId, {
        name,
        phone,
        avatar,
      } as any);

      res.status(statusCodes.OK).json({
        success: true,
        message: 'Profile updated successfully',
        data: user,
      });
    },
  );

  // Change password endpoint
  static changePassword = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      if (!req.userId) {
        throw new ApiErrorHandler(
          messages.UNAUTHORIZED,
          statusCodes.UNAUTHORIZED,
        );
      }

      const { current_password, new_password } = req.body;

      await AuthService.changePassword(
        req.userId,
        current_password,
        new_password,
      );

      res.status(statusCodes.OK).json({
        success: true,
        message: 'Password changed successfully',
      });
    },
  );
}
