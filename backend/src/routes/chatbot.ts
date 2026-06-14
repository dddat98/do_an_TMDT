import { Router } from 'express';
import { ChatbotController } from '../controllers/chatbotController';
import { authenticateToken } from '../middleware/auth';
import { chatLimiter } from '../middleware/rateLimiter';
import { body, validationResult } from 'express-validator';
import { statusCodes, messages } from '../constants/index';

const router = Router();

// Validation middleware for message
const validateMessage = (
  req: any,
  res: any,
  next: any,
) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(statusCodes.BAD_REQUEST).json({
      success: false,
      message: messages.INVALID_INPUT,
      errors: { message: 'Invalid message format' },
    });
    return;
  }
  next();
};

// All routes require authentication
router.use(authenticateToken);

// Send message to chatbot
router.post(
  '/send',
  chatLimiter,
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message cannot be empty')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message must be between 1 and 2000 characters'),
  validateMessage,
  ChatbotController.sendMessage,
);

// Get chat history
router.get(
  '/history',
  ChatbotController.getChatHistory,
);

// Clear chat history
router.delete(
  '/history',
  ChatbotController.clearChatHistory,
);

// Search chat history
router.get(
  '/search',
  ChatbotController.searchChatHistory,
);

// Get chat statistics
router.get(
  '/stats',
  ChatbotController.getChatStats,
);

export default router;
