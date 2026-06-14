import { Request, Response, NextFunction } from 'express';
import { statusCodes, messages } from '../constants/index';
import logger from '../utils/logger';

export interface ApiError extends Error {
  statusCode: number;
  isOperational?: boolean;
}

export class ApiErrorHandler extends Error implements ApiError {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  error: ApiError | Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  logger.error('Error occurred:', {
    message: error.message,
    stack: error.stack,
  });

  if (error instanceof ApiErrorHandler) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  // Handle unexpected errors
  res.status(statusCodes.INTERNAL_ERROR).json({
    success: false,
    message: messages.INTERNAL_ERROR,
  });
};

export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
