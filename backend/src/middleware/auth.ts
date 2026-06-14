import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { config } from '../config/index';
import { messages, statusCodes } from '../constants/index';
import logger from '../utils/logger';

// Extend Express Request to include user info
declare global {
  namespace Express {
    interface Request {
      userId?: number;
      userRole?: string;
      userEmail?: string;
    }
  }
}

export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(statusCodes.UNAUTHORIZED).json({
        success: false,
        message: messages.INVALID_TOKEN,
      });
      return;
    }

    const decoded = jwt.verify(token, config.jwt.secret as string) as JwtPayload;

    if (!decoded.userId) {
      res.status(statusCodes.UNAUTHORIZED).json({
        success: false,
        message: messages.INVALID_TOKEN,
      });
      return;
    }

    req.userId = decoded.userId;
    req.userRole = decoded.role;
    req.userEmail = decoded.email;

    next();
  } catch (error) {
    logger.error('Token verification error:', error);

    if (error instanceof jwt.TokenExpiredError) {
      res.status(statusCodes.UNAUTHORIZED).json({
        success: false,
        message: messages.TOKEN_EXPIRED,
      });
      return;
    }

    res.status(statusCodes.UNAUTHORIZED).json({
      success: false,
      message: messages.INVALID_TOKEN,
    });
  }
};

export const authorizeRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.userRole || !allowedRoles.includes(req.userRole)) {
      logger.warn(
        `Unauthorized access attempt by user ${req.userId} with role ${req.userRole}`,
      );
      res.status(statusCodes.FORBIDDEN).json({
        success: false,
        message: messages.FORBIDDEN,
      });
      return;
    }

    next();
  };
};
