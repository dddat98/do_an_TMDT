import pool from '../config/database';
import logger from '../utils/logger';
import { hashPassword } from '../utils/helpers';

export const seedDatabase = async (): Promise<void> => {
  const connection = await pool.getConnection();

  try {
    const categories = [
      'Trai cay noi dia',
      'Trai cay nhap khau',
      'Nuoc ep va combo',
      'Qua bieu premium',
    ];

    for (const name of categories) {
      await connection.query('INSERT IGNORE INTO categories (name) VALUES (?)', [name]);
    }

    // Create default accounts if they don't exist
    const defaultUsers = [
      { name: 'Admin User', email: 'admin@example.com', phone: '0900000001', role: 'admin' },
      { name: 'Seller User', email: 'seller@example.com', phone: '0900000002', role: 'seller' },
      { name: 'Buyer User', email: 'buyer@example.com', phone: '0900000003', role: 'buyer' },
    ];

    const hashedPassword = await hashPassword('123456');
    let sellerId: number | undefined;

    for (const userData of defaultUsers) {
      const [existingUser] = await connection.query(
        'SELECT id FROM users WHERE email = ?',
        [userData.email],
      );

      if ((existingUser as any[]).length === 0) {
        const [result] = await connection.query(
          'INSERT INTO users (name, email, password, phone, role, status) VALUES (?, ?, ?, ?, ?, ?)',
          [userData.name, userData.email, hashedPassword, userData.phone, userData.role, 'active'],
        );

        const userId = (result as any).insertId;

        if (userData.role === 'seller') {
          sellerId = userId;
          await connection.query('INSERT INTO seller_info (user_id, business_name, verified) VALUES (?, ?, ?)', [
            userId,
            'Fruit Export Market',
            true,
          ]);
        }

        if (userData.role === 'seller' || userData.role === 'buyer') {
          await connection.query('INSERT INTO wallets (user_id, balance) VALUES (?, ?)', [userId, 0]);
        }
      } else {
        const [user] = await connection.query(
          'SELECT id FROM users WHERE email = ?',
          [userData.email],
        );
        if (userData.role === 'seller') {
          sellerId = (user as any[])[0]?.id;
        }
      }
    }

    // If no seller found, use the first one created
    if (!sellerId) {
      const [sellerRows] = await connection.query(
        'SELECT id FROM users WHERE role = "seller" ORDER BY id ASC LIMIT 1',
      );
      sellerId = (sellerRows as any[])[0]?.id;
    }

    const [catRows] = await connection.query('SELECT id, name FROM categories ORDER BY id ASC');
    const categoryMap = new Map<string, number>((catRows as any[]).map((row) => [row.name, row.id]));

    const [productCountRows] = await connection.query('SELECT COUNT(*) AS count FROM products');
    const productCount = Number((productCountRows as any[])[0]?.count ?? 0);

    const [voucherCountRows] = await connection.query('SELECT COUNT(*) AS count FROM vouchers');
    const voucherCount = Number((voucherCountRows as any[])[0]?.count ?? 0);

    if (sellerId && productCount === 0) {
      const products = [
        {
          category: 'Trai cay noi dia',
          name: 'Nho xanh khong hat',
          description: 'Nho xanh khong hat, tuoi mai, co do ngot cao',
          price: 189000,
          image_url: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=900&q=80',
          unit: 'kg',
          in_stock: 36,
          rating: 4.8,
          total_reviews: 143,
          discount: 14,
          origin: 'Viet Nam',
          harvest_date: '2026-05-01',
          images_json: JSON.stringify([]),
        },
        {
          category: 'Trai cay noi dia',
          name: 'Dau tay huu co',
          description: 'Dau tay huu co, khong hoa chat, duong lieu',
          price: 129000,
          image_url: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=80',
          unit: 'hop',
          in_stock: 22,
          rating: 4.7,
          total_reviews: 87,
          discount: 0,
          origin: 'Viet Nam',
          harvest_date: '2026-05-02',
          images_json: JSON.stringify([]),
        },
        {
          category: 'Trai cay nhap khau',
          name: 'Xoai cat chu',
          description: 'Xoai cat chu, ngon, duong cao',
          price: 95000,
          image_url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80',
          unit: 'kg',
          in_stock: 14,
          rating: 4.6,
          total_reviews: 112,
          discount: 17,
          origin: 'Viet Nam',
          harvest_date: '2026-05-03',
          images_json: JSON.stringify([]),
        },
        {
          category: 'Qua bieu premium',
          name: 'Kiwi vang tuoi',
          description: 'Kiwi vang tuoi, giau vitamin C',
          price: 169000,
          image_url: 'https://images.unsplash.com/photo-1610917047732-8d88f0a10a4a?auto=format&fit=crop&w=900&q=80',
          unit: 'kg',
          in_stock: 0,
          rating: 4.9,
          total_reviews: 65,
          discount: 0,
          origin: 'New Zealand',
          harvest_date: '2026-05-04',
          images_json: JSON.stringify([]),
        },
      ];

      for (const product of products) {
        const categoryId = categoryMap.get(product.category);
        if (!categoryId) continue;

        await connection.query(
          `INSERT INTO products
           (seller_id, category_id, name, description, price, image_url, unit, in_stock, status, rating, total_reviews, origin, discount, harvest_date, images_json)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?)`,
          [
            sellerId,
            categoryId,
            product.name,
            product.description,
            product.price,
            product.image_url,
            product.unit,
            product.in_stock,
            product.rating,
            product.total_reviews,
            product.origin,
            product.discount,
            product.harvest_date,
            product.images_json,
          ],
        );
      }
    }

    if (sellerId && voucherCount === 0) {
      const vouchers = [
        {
          code: 'FRUIT10',
          description: 'Giam 10% cho don hang dau tien',
          discount_type: 'percentage',
          discount_value: 10,
          max_discount: 100000,
          min_order: 0,
          max_uses: 999,
          current_uses: 0,
          expiry_date: '2099-12-31 23:59:59',
          status: 'active',
        },
        {
          code: 'FRUIT30',
          description: 'Giam 30,000d cho don hang tu 300,000d',
          discount_type: 'fixed',
          discount_value: 30000,
          max_discount: null,
          min_order: 300000,
          max_uses: 100,
          current_uses: 12,
          expiry_date: '2099-12-31 23:59:59',
          status: 'active',
        },
        {
          code: 'SHIPFREE',
          description: 'Giam phi van chuyen 30,000d',
          discount_type: 'fixed',
          discount_value: 30000,
          max_discount: 30000,
          min_order: 200000,
          max_uses: 50,
          current_uses: 4,
          expiry_date: '2099-12-31 23:59:59',
          status: 'active',
        },
      ];

      for (const voucher of vouchers) {
        await connection.query(
          `INSERT IGNORE INTO vouchers
           (code, description, discount_type, discount_value, max_discount, min_order, max_uses, current_uses, expiry_date, status, created_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)` ,
          [
            voucher.code,
            voucher.description,
            voucher.discount_type,
            voucher.discount_value,
            voucher.max_discount,
            voucher.min_order,
            voucher.max_uses,
            voucher.current_uses,
            voucher.expiry_date,
            voucher.status,
            sellerId,
          ],
        );
      }
    }

    logger.info('Seed data initialized successfully');
  } finally {
    connection.release();
  }
};

if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    try {
      await seedDatabase();
      await pool.end();
      process.exit(0);
    } catch (error) {
      console.error('Fatal seed error:', error);
      await pool.end();
      process.exit(1);
    }
  })();
}