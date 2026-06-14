import { Router } from 'express';
import { WalletController } from '../controllers/walletController';
import { authenticateToken, authorizeRole } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.get('/me', WalletController.getMyWallet);
router.get('/transactions', WalletController.getTransactions);
router.post('/topup', WalletController.topUp);
router.post('/withdraw', authorizeRole(['seller', 'admin']), WalletController.withdraw);

export default router;