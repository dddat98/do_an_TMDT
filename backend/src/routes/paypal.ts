import { Router } from 'express';
import PayPalController from '../controllers/paypalController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// create order server-side (allow guest creation for demo)
router.post('/create', PayPalController.createOrder ?? ((req, res) => res.status(404).send('Not implemented')));

// capture will be called by client after successful client-side capture to record payment server-side
// guest access allowed for demo/testing
router.post('/capture', PayPalController.capture);
router.post('/capture-now', PayPalController.captureNow);

// webhook endpoint for PayPal (public)
router.post('/webhook', PayPalController.webhook);

export default router;
