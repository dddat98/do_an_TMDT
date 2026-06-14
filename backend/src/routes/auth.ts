import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';
import {
  registerValidator,
  loginValidator,
  validate,
  updateProfileValidator,
  changePasswordValidator,
} from '../validators/index';

const router = Router();

// Public routes
router.post(
  '/register',
  authLimiter,
  registerValidator,
  validate,
  AuthController.register,
);

router.post(
  '/login',
  authLimiter,
  loginValidator,
  validate,
  AuthController.login,
);

// Protected routes
router.post(
  '/logout',
  authenticateToken,
  AuthController.logout,
);

router.get(
  '/profile',
  authenticateToken,
  AuthController.getProfile,
);

router.put(
  '/profile',
  authenticateToken,
  updateProfileValidator,
  validate,
  AuthController.updateProfile,
);

router.put(
  '/change-password',
  authenticateToken,
  changePasswordValidator,
  validate,
  AuthController.changePassword,
);

export default router;
