import { Request, Response } from 'express';
import { ChatbotService } from '../services/chatbotService';
import { asyncHandler, ApiErrorHandler } from '../middleware/errorHandler';
import { messages, statusCodes } from '../constants/index';
import logger from '../utils/logger';

export class ChatbotController {
  // Send message to chatbot
  static sendMessage = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      if (!req.userId) {
        throw new ApiErrorHandler(
          messages.UNAUTHORIZED,
          statusCodes.UNAUTHORIZED,
        );
      }

      const { message } = req.body;

      if (!message) {
        throw new ApiErrorHandler(
          'Message is required',
          statusCodes.BAD_REQUEST,
        );
      }

      const result = await ChatbotService.sendMessage(req.userId, message);

      res.status(statusCodes.OK).json({
        success: true,
        message: 'Message sent successfully',
        data: result,
      });
    },
  );

  // Get chat history
  static getChatHistory = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      if (!req.userId) {
        throw new ApiErrorHandler(
          messages.UNAUTHORIZED,
          statusCodes.UNAUTHORIZED,
        );
      }

      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);

      const history = await ChatbotService.getChatHistory(req.userId, limit);

      res.status(statusCodes.OK).json({
        success: true,
        message: 'Chat history retrieved successfully',
        data: history,
      });
    },
  );

  // Clear chat history
  static clearChatHistory = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      if (!req.userId) {
        throw new ApiErrorHandler(
          messages.UNAUTHORIZED,
          statusCodes.UNAUTHORIZED,
        );
      }

      await ChatbotService.clearChatHistory(req.userId);

      res.status(statusCodes.OK).json({
        success: true,
        message: 'Chat history cleared successfully',
      });
    },
  );

  // Search chat history
  static searchChatHistory = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      if (!req.userId) {
        throw new ApiErrorHandler(
          messages.UNAUTHORIZED,
          statusCodes.UNAUTHORIZED,
        );
      }

      const { search } = req.query;

      if (!search) {
        throw new ApiErrorHandler(
          'Search text is required',
          statusCodes.BAD_REQUEST,
        );
      }

      const results = await ChatbotService.searchChatHistory(
        req.userId,
        search as string,
      );

      res.status(statusCodes.OK).json({
        success: true,
        message: 'Search completed successfully',
        data: results,
      });
    },
  );

  // Get chat statistics
  static getChatStats = asyncHandler(
    async (req: Request, res: Response): Promise<void> => {
      if (!req.userId) {
        throw new ApiErrorHandler(
          messages.UNAUTHORIZED,
          statusCodes.UNAUTHORIZED,
        );
      }

      const stats = await ChatbotService.getChatStats(req.userId);

      res.status(statusCodes.OK).json({
        success: true,
        message: 'Chat statistics retrieved successfully',
        data: stats,
      });
    },
  );
}
