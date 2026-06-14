import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Import middleware
import { errorHandler, asyncHandler } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimiter';

// Import config
import { config } from './config/index';
import logger from './utils/logger';
import pool from './config/database';
import { runMigrations } from './database/migrate';
import { seedDatabase } from './database/seed';
import authRoutes from './routes/auth';
import productRoutes from './routes/product';
import chatbotRoutes from './routes/chatbot';
import orderRoutes from './routes/order';
import voucherRoutes from './routes/voucher';
import walletRoutes from './routes/wallet';
import paypalRoutes from './routes/paypal';

dotenv.config();

const app: Express = express();

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// ============ Middleware ============

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Logging middleware
app.use(
  morgan(
    ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms',
    {
      stream: fs.createWriteStream(path.join(logsDir, 'access.log'), {
        flags: 'a',
      }),
    },
  ),
);

// Rate limiting
app.use(apiLimiter);

// ============ Health Check ============

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// ============ API Routes ============

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/vouchers', voucherRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/paypal', paypalRoutes);
app.use('/api/chatbot', chatbotRoutes);

// TODO: Add more routes
// import productRoutes from './routes/product';
// import cartRoutes from './routes/cart';
// import orderRoutes from './routes/order';
// import walletRoutes from './routes/wallet';
// app.use('/api/products', productRoutes);
// app.use('/api/cart', cartRoutes);
// app.use('/api/orders', orderRoutes);
// app.use('/api/wallet', walletRoutes);

// ============ 404 Handler ============

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// ============ Error Handler ============

app.use(errorHandler);

// ============ Database Connection ============

const testDatabaseConnection = async (): Promise<void> => {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    logger.info('✅ Database connection successful');
  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};

// ============ Server Startup ============

const startServer = async (): Promise<void> => {
  try {
    // Test database connection
    await testDatabaseConnection();

    // Run migrations
    await runMigrations();

    // Seed database with initial data
    await seedDatabase();

    // Start server
    const port = config.port;
    app.listen(port, () => {
      logger.info(`✅ Server running on http://localhost:${port}`);
      logger.info(`📝 Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// Start the server
startServer();

export default app;
