import { Router } from 'express';
import { ProductController } from '../controllers/productController';
import { authenticateToken, authorizeRole } from '../middleware/auth';
import { validate, createProductValidator, getProductValidator } from '../validators/index';

const router = Router();

router.get('/', ProductController.getProducts);
router.get('/seller/me', authenticateToken, authorizeRole(['seller', 'admin']), ProductController.getMyProducts);
router.get('/:id', getProductValidator, validate, ProductController.getProductById);
router.post('/batch', ProductController.getProductsByIds);
router.post('/', authenticateToken, authorizeRole(['seller', 'admin']), createProductValidator, validate, ProductController.createProduct);
router.patch('/:id/stock', authenticateToken, authorizeRole(['seller', 'admin']), ProductController.updateStock);
router.post('/:id/adjust-stock', authenticateToken, authorizeRole(['seller', 'admin']), ProductController.adjustStock);

export default router;
