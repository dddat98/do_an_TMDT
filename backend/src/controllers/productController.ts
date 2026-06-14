import { Request, Response } from 'express';
import { ProductService } from '../services/productService';
import { asyncHandler, ApiErrorHandler } from '../middleware/errorHandler';
import { messages, statusCodes } from '../constants/index';

export class ProductController {
  static getProducts = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
    const products = await ProductService.getAllProducts();
    res.status(statusCodes.OK).json({ success: true, message: 'Products retrieved successfully', data: products });
  });

  static getProductById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const product = await ProductService.getProductById(Number(req.params.id));
    res.status(statusCodes.OK).json({ success: true, message: 'Product retrieved successfully', data: product });
  });

  static getProductsByIds = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.map(Number).filter((id: number) => Number.isFinite(id))
      : [];
    const products = await ProductService.getProductsByIds(ids);
    res.status(statusCodes.OK).json({ success: true, message: 'Products retrieved successfully', data: products });
  });

  static getMyProducts = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);
    const products = await ProductService.getProductsBySeller(req.userId);
    res.status(statusCodes.OK).json({ success: true, message: 'My products retrieved successfully', data: products });
  });

  static createProduct = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    if (!req.userId) throw new ApiErrorHandler(messages.UNAUTHORIZED, statusCodes.UNAUTHORIZED);
    const product = await ProductService.createProduct({
      sellerId: req.userId,
      category: req.body.category,
      name: req.body.name,
      description: req.body.description,
      price: Number(req.body.price),
      image: req.body.image,
      unit: req.body.unit,
      stock: Number(req.body.stock ?? req.body.in_stock ?? 0),
      discount: req.body.discount !== undefined ? Number(req.body.discount) : undefined,
      origin: req.body.origin,
      harvestDate: req.body.harvestDate,
      images: Array.isArray(req.body.images) ? req.body.images : [],
    });
    res.status(statusCodes.CREATED).json({ success: true, message: 'Product created successfully', data: product });
  });

  static updateStock = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const product = await ProductService.updateStock(Number(req.params.id), Number(req.body.stock));
    res.status(statusCodes.OK).json({ success: true, message: 'Stock updated successfully', data: product });
  });

  static adjustStock = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const delta = Number(req.body.delta);
    const product = await ProductService.adjustStockWithTransaction(Number(req.params.id), delta);
    res.status(statusCodes.OK).json({ success: true, message: 'Stock adjusted successfully', data: product });
  });
}
