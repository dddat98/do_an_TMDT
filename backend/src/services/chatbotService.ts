import { OpenAI } from 'openai';
import { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import pool from '../config/database';
import { config } from '../config/index';
import { ApiErrorHandler } from '../middleware/errorHandler';
import { messages, statusCodes } from '../constants/index';
import logger from '../utils/logger';

const openai = new OpenAI({
  apiKey: config.openai.apiKey,
});

interface ChatMessage {
  id: number;
  user_id: number;
  message_text: string;
  response_text?: string;
  message_type: 'user' | 'bot';
  created_at: Date;
}

export class ChatbotService {
  // System prompt for fruit e-commerce chatbot
  private static readonly SYSTEM_PROMPT = `You are a helpful fruit e-commerce customer support chatbot for a Vietnamese online fruit marketplace. 
You provide friendly and professional support in Vietnamese.
You can help customers with:
- Product information and recommendations
- Order tracking and status
- Delivery and shipping questions
- Returns and refunds
- Payment methods
- Account management
- General fruit and health information

When customers ask about specific orders, politely ask them to login or provide their order number.
Always be polite, professional, and helpful.
If you don't know something, recommend they contact customer support at support@fruitmarket.vn`;

  private static buildFallbackResponse(userMessage: string): string {
    const text = userMessage.toLowerCase();

    if (text.includes('san pham') || text.includes('trai cay') || text.includes('fruit')) {
      return 'Sàn của bạn tập trung vào trái cây nội địa và nhập khẩu, có danh mục sản phẩm, giỏ hàng, voucher, thanh toán và quản lý kho cho seller.';
    }

    if (text.includes('don hang') || text.includes('order')) {
      return 'Bạn có thể theo dõi đơn hàng trong mục Orders. Hệ thống hỗ trợ trạng thái pending, confirmed, shipped, delivered, cancelled và returned.';
    }

    if (text.includes('thanh toan') || text.includes('paypal') || text.includes('wallet')) {
      return 'Nền tảng hỗ trợ thanh toán qua PayPal và ví điện tử. Phần checkout sẽ tính tổng tiền, phí ship, thuế và voucher trước khi thanh toán.';
    }

    if (text.includes('seller') || text.includes('ban hang')) {
      return 'Seller có thể quản lý sản phẩm, tồn kho, đơn hàng và doanh thu. Hệ thống có sẵn màn hình quản lý sản phẩm và cập nhật stock.';
    }

    return 'Đây là sàn thương mại xuất khẩu trái cây với các chức năng chính: tài khoản, sản phẩm, kho hàng, giỏ hàng, thanh toán, chatbot và dashboard cho buyer/seller/admin.';
  }

  // Send message and get AI response
  static async sendMessage(
    userId: number,
    userMessage: string,
  ): Promise<{
    userMessage: ChatMessage;
    botResponse: ChatMessage;
  }> {
    const connection = await pool.getConnection();

    try {
      // Validate input
      if (!userMessage || userMessage.trim().length === 0) {
        throw new ApiErrorHandler(
          'Message cannot be empty',
          statusCodes.BAD_REQUEST,
        );
      }

      if (userMessage.length > 2000) {
        throw new ApiErrorHandler(
          'Message is too long (max 2000 characters)',
          statusCodes.BAD_REQUEST,
        );
      }

      // Save user message to database
      const [messageResult] = await connection.query(
        'INSERT INTO chat_messages (user_id, message_text, message_type) VALUES (?, ?, ?)',
        [userId, userMessage, 'user'],
      );

      const userMessageId = (messageResult as any).insertId;

      // Get recent chat history for context (last 10 messages)
      const [recentMessages] = await connection.query(
        `SELECT message_text, message_type FROM chat_messages 
         WHERE user_id = ? AND message_type IN ('user', 'bot')
         ORDER BY created_at DESC 
         LIMIT 10`,
        [userId],
      );

      // Reverse to get chronological order
      const messageHistory: ChatCompletionMessageParam[] = (recentMessages as any[])
        .reverse()
        .slice(0, 10)
        .map((msg: any) => ({
          role: msg.message_type === 'bot' ? 'assistant' : 'user',
          content: msg.message_text,
        }));

      let botResponseText = this.buildFallbackResponse(userMessage);

      if (config.openai.apiKey && !config.openai.apiKey.includes('replace_with_your_openai_api_key')) {
        try {
          const response = await openai.chat.completions.create({
            model: config.openai.model,
            messages: [
              {
                role: 'system',
                content: this.SYSTEM_PROMPT,
              },
              ...messageHistory,
              {
                role: 'user',
                content: userMessage,
              },
            ],
            max_tokens: 500,
            temperature: 0.7,
          });

          botResponseText =
            response.choices[0]?.message?.content || botResponseText;
        } catch (apiError) {
          logger.warn('OpenAI unavailable, using fallback chatbot response.', apiError);
        }
      }

      // Save bot response to database
      const [responseResult] = await connection.query(
        'INSERT INTO chat_messages (user_id, message_text, response_text, message_type) VALUES (?, ?, ?, ?)',
        [userId, userMessage, botResponseText, 'bot'],
      );

      const botMessageId = (responseResult as any).insertId;

      logger.info(`Chat message processed for user ${userId}`);

      return {
        userMessage: {
          id: userMessageId,
          user_id: userId,
          message_text: userMessage,
          message_type: 'user',
          created_at: new Date(),
        },
        botResponse: {
          id: botMessageId,
          user_id: userId,
          message_text: botResponseText,
          response_text: botResponseText,
          message_type: 'bot',
          created_at: new Date(),
        },
      };
    } catch (error) {
      logger.error('Chatbot error:', error);
      if (error instanceof ApiErrorHandler) {
        throw error;
      }

      throw new ApiErrorHandler(
        'Failed to process your message. Please try again later.',
        statusCodes.INTERNAL_ERROR,
      );
    } finally {
      connection.release();
    }
  }

  // Get chat history for a user
  static async getChatHistory(
    userId: number,
    limit: number = 20,
  ): Promise<ChatMessage[]> {
    try {
      const [messages] = await pool.query(
        `SELECT id, user_id, message_text, response_text, message_type, created_at 
         FROM chat_messages 
         WHERE user_id = ? 
         ORDER BY created_at DESC 
         LIMIT ?`,
        [userId, limit],
      );

      return (messages as ChatMessage[]).reverse();
    } catch (error) {
      logger.error('Get chat history error:', error);
      throw new ApiErrorHandler(
        'Failed to retrieve chat history',
        statusCodes.INTERNAL_ERROR,
      );
    }
  }

  // Clear chat history for a user
  static async clearChatHistory(userId: number): Promise<void> {
    const connection = await pool.getConnection();

    try {
      await connection.query(
        'DELETE FROM chat_messages WHERE user_id = ?',
        [userId],
      );

      logger.info(`Chat history cleared for user ${userId}`);
    } catch (error) {
      logger.error('Clear chat history error:', error);
      throw new ApiErrorHandler(
        'Failed to clear chat history',
        statusCodes.INTERNAL_ERROR,
      );
    } finally {
      connection.release();
    }
  }

  // Search chat messages
  static async searchChatHistory(
    userId: number,
    searchText: string,
  ): Promise<ChatMessage[]> {
    try {
      if (!searchText || searchText.trim().length === 0) {
        throw new ApiErrorHandler(
          'Search text cannot be empty',
          statusCodes.BAD_REQUEST,
        );
      }

      const [messages] = await pool.query(
        `SELECT id, user_id, message_text, response_text, message_type, created_at 
         FROM chat_messages 
         WHERE user_id = ? AND (message_text LIKE ? OR response_text LIKE ?)
         ORDER BY created_at DESC 
         LIMIT 50`,
        [userId, `%${searchText}%`, `%${searchText}%`],
      );

      return messages as ChatMessage[];
    } catch (error) {
      logger.error('Search chat history error:', error);
      throw new ApiErrorHandler(
        'Failed to search chat history',
        statusCodes.INTERNAL_ERROR,
      );
    }
  }

  // Get chat statistics
  static async getChatStats(userId: number): Promise<{
    totalMessages: number;
    totalConversations: number;
    lastMessageTime?: Date;
  }> {
    try {
      const [result] = await pool.query(
        `SELECT COUNT(*) as totalMessages FROM chat_messages WHERE user_id = ?`,
        [userId],
      );

      const [lastMsg] = await pool.query(
        `SELECT created_at FROM chat_messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
        [userId],
      );

      return {
        totalMessages: (result as any[])[0].totalMessages,
        totalConversations: Math.ceil((result as any[])[0].totalMessages / 2), // Rough estimate
        lastMessageTime: (lastMsg as any[])[0]?.created_at,
      };
    } catch (error) {
      logger.error('Get chat stats error:', error);
      throw new ApiErrorHandler(
        'Failed to retrieve chat statistics',
        statusCodes.INTERNAL_ERROR,
      );
    }
  }
}
