import { Router } from 'express';
import { OrderController } from '../controllers/orderController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.post('/', OrderController.createOrder);
router.get('/my', OrderController.getMyOrders);
router.get('/:id', OrderController.getOrderById);
router.get('/:id/payments', OrderController.getPayments);
router.patch('/:id/cancel', OrderController.cancelOrder);
router.patch('/:id/return', OrderController.returnOrder);

export default router;
