import pool from '../config/database';
import logger from '../utils/logger';
import { ApiErrorHandler } from '../middleware/errorHandler';
import { messages, statusCodes } from '../constants/index';

export type ProductRecord = {
  id: number;
  sellerId: number;
  categoryId: number;
  category: string;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  images: string[];
  unit: string | null;
  stock: number;
  status: 'active' | 'inactive' | 'discontinued';
  rating: number;
  reviewCount: number;
  discount?: number;
  origin?: string | null;
  harvestDate?: string | null;
};

const rowToProduct = (row: any): ProductRecord => ({
  id: row.id,
  sellerId: row.sellerId,
  categoryId: row.categoryId,
  category: row.category,
  name: row.name,
  description: row.description,
  price: Number(row.price),
  image: row.image,
  images: (() => {
    if (!row.images) {
      return row.image ? [row.image] : [];
    }

    if (Array.isArray(row.images)) {
      return row.images;
    }

    if (typeof row.images === 'string') {
      try {
        const parsed = JSON.parse(row.images);
        return Array.isArray(parsed) ? parsed : row.image ? [row.image] : [];
      } catch {
        return row.image ? [row.image] : [];
      }
    }

    return row.image ? [row.image] : [];
  })(),
  unit: row.unit,
  stock: Number(row.stock),
  status: row.status,
  rating: Number(row.rating ?? 0),
  reviewCount: Number(row.reviewCount ?? 0),
  discount: row.discount !== null && row.discount !== undefined ? Number(row.discount) : undefined,
  origin: row.origin,
  harvestDate: row.harvestDate,
});

const upsertCategory = async (categoryName: string): Promise<number> => {
  const connection = await pool.getConnection();

  try {
    const [existingRows] = await connection.query(
      'SELECT id FROM categories WHERE name = ?',
      [categoryName],
    );

    if ((existingRows as any[]).length > 0) {
      return (existingRows as any[])[0].id;
    }

    const [result] = await connection.query(
      'INSERT INTO categories (name) VALUES (?)',
      [categoryName],
    );

    return (result as any).insertId;
  } finally {
    connection.release();
  }
};

export class ProductService {
  static async getAllProducts(): Promise<ProductRecord[]> {
    const [rows] = await pool.query(
      `SELECT p.id,
              p.seller_id AS sellerId,
              p.category_id AS categoryId,
              c.name AS category,
              p.name,
              p.description,
              p.price,
              p.image_url AS image,
              p.unit,
              p.in_stock AS stock,
              p.status,
              p.rating,
              p.total_reviews AS reviewCount,
              p.origin,
              p.discount,
              p.harvest_date AS harvestDate,
              p.images_json AS images
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.created_at DESC`,
    );

    return (rows as any[]).map(rowToProduct);
  }

  static async getProductById(id: number): Promise<ProductRecord> {
    const [rows] = await pool.query(
      `SELECT p.id,
              p.seller_id AS sellerId,
              p.category_id AS categoryId,
              c.name AS category,
              p.name,
              p.description,
              p.price,
              p.image_url AS image,
              p.unit,
              p.in_stock AS stock,
              p.status,
              p.rating,
              p.total_reviews AS reviewCount,
              p.origin,
              p.discount,
              p.harvest_date AS harvestDate,
              p.images_json AS images
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`,
      [id],
    );

    if ((rows as any[]).length === 0) {
      throw new ApiErrorHandler(messages.PRODUCT_NOT_FOUND, statusCodes.NOT_FOUND);
    }

    return rowToProduct((rows as any[])[0]);
  }

  static async getProductsByIds(ids: number[]): Promise<ProductRecord[]> {
    if (!ids.length) return [];

    const placeholders = ids.map(() => '?').join(',');
    const [rows] = await pool.query(
      `SELECT p.id,
              p.seller_id AS sellerId,
              p.category_id AS categoryId,
              c.name AS category,
              p.name,
              p.description,
              p.price,
              p.image_url AS image,
              p.unit,
              p.in_stock AS stock,
              p.status,
              p.rating,
              p.total_reviews AS reviewCount,
              p.origin,
              p.discount,
              p.harvest_date AS harvestDate,
              p.images_json AS images
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id IN (${placeholders})`,
      ids,
    );

    return (rows as any[]).map(rowToProduct);
  }

  static async getProductsBySeller(sellerId: number): Promise<ProductRecord[]> {
    const [rows] = await pool.query(
      `SELECT p.id,
              p.seller_id AS sellerId,
              p.category_id AS categoryId,
              c.name AS category,
              p.name,
              p.description,
              p.price,
              p.image_url AS image,
              p.unit,
              p.in_stock AS stock,
              p.status,
              p.rating,
              p.total_reviews AS reviewCount,
              p.origin,
              p.discount,
              p.harvest_date AS harvestDate,
              p.images_json AS images
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.seller_id = ?
       ORDER BY p.created_at DESC`,
      [sellerId],
    );

    return (rows as any[]).map(rowToProduct);
  }

  static async createProduct(input: {
    sellerId: number;
    category: string;
    name: string;
    description?: string;
    price: number;
    image?: string;
    unit?: string;
    stock: number;
    discount?: number;
    origin?: string;
    harvestDate?: string;
    images?: string[];
  }): Promise<ProductRecord> {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const categoryId = await upsertCategory(input.category);

      const [result] = await connection.query(
        `INSERT INTO products
         (seller_id, category_id, name, description, price, image_url, unit, in_stock, status, rating, total_reviews, origin, discount, harvest_date, images_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', 0, 0, ?, ?, ?, ?)`,
        [
          input.sellerId,
          categoryId,
          input.name,
          input.description || null,
          input.price,
          input.image || null,
          input.unit || null,
          input.stock,
          input.origin || null,
          input.discount ?? null,
          input.harvestDate || null,
          JSON.stringify(input.images || []),
        ],
      );

      const productId = (result as any).insertId;
      await connection.commit();
      logger.info(`Product created: ${input.name}`);
      return this.getProductById(productId);
    } catch (error) {
      await connection.rollback();
      logger.error('Create product error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  static async updateStock(productId: number, stock: number): Promise<ProductRecord> {
    const connection = await pool.getConnection();

    try {
      await connection.query('UPDATE products SET in_stock = ? WHERE id = ?', [stock, productId]);
      return this.getProductById(productId);
    } finally {
      connection.release();
    }
  }

  static async adjustStockWithTransaction(
    productId: number,
    delta: number,
  ): Promise<ProductRecord> {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const [rows] = await connection.query('SELECT in_stock FROM products WHERE id = ? FOR UPDATE', [productId]);

      if ((rows as any[]).length === 0) {
        throw new ApiErrorHandler(messages.PRODUCT_NOT_FOUND, statusCodes.NOT_FOUND);
      }

      const current = Number((rows as any[])[0].in_stock);
      const next = current + delta;

      if (next < 0) {
        throw new ApiErrorHandler(messages.STOCK_INSUFFICIENT, statusCodes.BAD_REQUEST);
      }

      await connection.query('UPDATE products SET in_stock = ? WHERE id = ?', [next, productId]);
      await connection.commit();
      return this.getProductById(productId);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}
