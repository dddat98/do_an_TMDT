import pool from '../config/database';
import logger from '../utils/logger';

const migrations = [
  // Users table
  `
    CREATE TABLE IF NOT EXISTS users (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      phone VARCHAR(20),
      avatar VARCHAR(255),
      role ENUM('buyer', 'seller', 'admin') DEFAULT 'buyer',
      status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_email (email),
      INDEX idx_role (role),
      INDEX idx_status (status)
    )
  `,

  // Seller info table
  `
    CREATE TABLE IF NOT EXISTS seller_info (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT UNIQUE NOT NULL,
      business_name VARCHAR(255),
      tax_code VARCHAR(100),
      bank_account VARCHAR(255),
      bank_name VARCHAR(255),
      verified BOOLEAN DEFAULT FALSE,
      verified_at TIMESTAMP NULL,
      rating DECIMAL(3, 2) DEFAULT 0,
      total_products INT DEFAULT 0,
      total_sales INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      INDEX idx_verified (verified),
      INDEX idx_rating (rating)
    )
  `,

  // User addresses table
  `
    CREATE TABLE IF NOT EXISTS user_addresses (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT NOT NULL,
      full_name VARCHAR(255) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      address VARCHAR(255) NOT NULL,
      city VARCHAR(100) NOT NULL,
      district VARCHAR(100),
      province VARCHAR(100),
      postal_code VARCHAR(20),
      is_default BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      INDEX idx_user_id (user_id),
      INDEX idx_is_default (is_default)
    )
  `,

  // Categories table
  `
    CREATE TABLE IF NOT EXISTS categories (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(255) NOT NULL UNIQUE,
      description TEXT,
      image_url VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `,

  // Products table
  `
    CREATE TABLE IF NOT EXISTS products (
      id INT PRIMARY KEY AUTO_INCREMENT,
      seller_id INT NOT NULL,
      category_id INT NOT NULL,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      price DECIMAL(10, 2) NOT NULL,
      image_url VARCHAR(255),
      unit VARCHAR(50),
      in_stock INT DEFAULT 0,
      status ENUM('active', 'inactive', 'discontinued') DEFAULT 'active',
      rating DECIMAL(3, 2) DEFAULT 0,
      total_reviews INT DEFAULT 0,
      discount DECIMAL(10, 2) DEFAULT 0,
      harvest_date DATE NULL,
      images_json JSON NULL,
      season VARCHAR(100),
      origin VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id),
      INDEX idx_seller_id (seller_id),
      INDEX idx_category_id (category_id),
      INDEX idx_status (status),
      FULLTEXT INDEX ft_name_desc (name, description)
    )
  `,

  // Cart items table
  `
    CREATE TABLE IF NOT EXISTS cart_items (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT NOT NULL,
      product_id INT NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE KEY unique_user_product (user_id, product_id),
      INDEX idx_user_id (user_id)
    )
  `,

  // Orders table
  `
    CREATE TABLE IF NOT EXISTS orders (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT NOT NULL,
      seller_id INT NOT NULL,
      order_number VARCHAR(50) UNIQUE NOT NULL,
      total_amount DECIMAL(10, 2) NOT NULL,
      shipping_fee DECIMAL(10, 2) DEFAULT 0,
      tax DECIMAL(10, 2) DEFAULT 0,
      discount DECIMAL(10, 2) DEFAULT 0,
      final_amount DECIMAL(10, 2) NOT NULL,
      status ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned') DEFAULT 'pending',
      payment_method VARCHAR(50),
      payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
      shipping_address TEXT NOT NULL,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (seller_id) REFERENCES users(id),
      INDEX idx_user_id (user_id),
      INDEX idx_seller_id (seller_id),
      INDEX idx_status (status),
      INDEX idx_payment_status (payment_status),
      INDEX idx_created_at (created_at)
    )
  `,

  // Order items table
  `
    CREATE TABLE IF NOT EXISTS order_items (
      id INT PRIMARY KEY AUTO_INCREMENT,
      order_id INT NOT NULL,
      product_id INT NOT NULL,
      quantity INT NOT NULL,
      unit_price DECIMAL(10, 2) NOT NULL,
      total_price DECIMAL(10, 2) NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id),
      INDEX idx_order_id (order_id)
    )
  `,

  // Reviews table
  `
    CREATE TABLE IF NOT EXISTS reviews (
      id INT PRIMARY KEY AUTO_INCREMENT,
      product_id INT NOT NULL,
      user_id INT NOT NULL,
      order_id INT,
      rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
      comment TEXT,
      image_url VARCHAR(255),
      helpful_count INT DEFAULT 0,
      status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      INDEX idx_product_id (product_id),
      INDEX idx_user_id (user_id),
      INDEX idx_rating (rating),
      INDEX idx_status (status)
    )
  `,

  // Vouchers table
  `
    CREATE TABLE IF NOT EXISTS vouchers (
      id INT PRIMARY KEY AUTO_INCREMENT,
      code VARCHAR(50) UNIQUE NOT NULL,
      description TEXT,
      discount_type ENUM('percentage', 'fixed') NOT NULL,
      discount_value DECIMAL(10, 2) NOT NULL,
      max_discount DECIMAL(10, 2),
      min_order DECIMAL(10, 2) DEFAULT 0,
      max_uses INT DEFAULT -1,
      current_uses INT DEFAULT 0,
      expiry_date TIMESTAMP NULL,
      status ENUM('active', 'inactive', 'expired') DEFAULT 'active',
      created_by INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id),
      INDEX idx_code (code),
      INDEX idx_status (status),
      INDEX idx_expiry_date (expiry_date)
    )
  `,

  // Wallets table
  `
    CREATE TABLE IF NOT EXISTS wallets (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT UNIQUE NOT NULL,
      balance DECIMAL(10, 2) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `,

  // Wallet transactions table
  `
    CREATE TABLE IF NOT EXISTS wallet_transactions (
      id INT PRIMARY KEY AUTO_INCREMENT,
      wallet_id INT NOT NULL,
      transaction_type ENUM('topup', 'payment', 'refund', 'withdrawal') NOT NULL,
      amount DECIMAL(10, 2) NOT NULL,
      balance_before DECIMAL(10, 2),
      balance_after DECIMAL(10, 2),
      description VARCHAR(255),
      reference_id VARCHAR(100),
      status ENUM('pending', 'completed', 'failed') DEFAULT 'completed',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
      INDEX idx_wallet_id (wallet_id),
      INDEX idx_created_at (created_at),
      INDEX idx_transaction_type (transaction_type)
    )
  `,

  // Chat messages table (for chatbot)
  `
    CREATE TABLE IF NOT EXISTS chat_messages (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT NOT NULL,
      message_text TEXT NOT NULL,
      response_text TEXT,
      message_type ENUM('user', 'bot') NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      INDEX idx_user_id (user_id),
      INDEX idx_created_at (created_at)
    )
  `,

  // Payment records table
  `
    CREATE TABLE IF NOT EXISTS payment_records (
      id INT PRIMARY KEY AUTO_INCREMENT,
      order_id INT NOT NULL,
      user_id INT NOT NULL,
      payment_method VARCHAR(50),
      transaction_id VARCHAR(255),
      amount DECIMAL(10, 2) NOT NULL,
      status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
      response_data JSON,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      INDEX idx_order_id (order_id),
      INDEX idx_transaction_id (transaction_id),
      INDEX idx_status (status)
    )
  `,

  // Shipping fees table
  `
    CREATE TABLE IF NOT EXISTS shipping_fees (
      id INT PRIMARY KEY AUTO_INCREMENT,
      city VARCHAR(255) NOT NULL UNIQUE,
      fee DECIMAL(10, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `,

  // Settings/Config table
  `
    CREATE TABLE IF NOT EXISTS settings (
      id INT PRIMARY KEY AUTO_INCREMENT,
      key_name VARCHAR(255) UNIQUE NOT NULL,
      key_value TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `,
];

export const runMigrations = async (): Promise<void> => {
  const connection = await pool.getConnection();

  try {
    for (const migration of migrations) {
      try {
        await connection.query(migration);
        logger.info('Migration executed successfully');
      } catch (error: any) {
        if (error.code === 'ER_TABLE_EXISTS_ERROR') {
          logger.warn('Table already exists, skipping...');
        } else {
          throw error;
        }
      }
    }

    const ensureColumn = async (
      tableName: string,
      columnName: string,
      columnDefinition: string,
    ): Promise<void> => {
      const [rows] = await connection.query(
        `SELECT COUNT(*) AS count
         FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = ?
           AND COLUMN_NAME = ?`,
        [tableName, columnName],
      );

      const exists = Number((rows as any[])[0]?.count ?? 0) > 0;
      if (!exists) {
        await connection.query(
          `ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDefinition}`,
        );
      }
    };

    await ensureColumn('products', 'discount', 'DECIMAL(10, 2) DEFAULT 0');
    await ensureColumn('products', 'harvest_date', 'DATE NULL');
    await ensureColumn('products', 'images_json', 'JSON NULL');

    logger.info('✅ All migrations completed successfully');
  } catch (error) {
    logger.error('❌ Migration failed:', error);
    throw error;
  } finally {
    connection.release();
  }
};

// Run migrations if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    try {
      await runMigrations();
      await pool.end();
      process.exit(0);
    } catch (error) {
      console.error('Fatal error:', error);
      await pool.end();
      process.exit(1);
    }
  })();
}
