import { Router } from 'express';
import { VoucherController } from '../controllers/voucherController';

const router = Router();

router.get('/active', VoucherController.getActiveVouchers);
router.post('/validate', VoucherController.validateVoucher);

export default router;
