import express from 'express';
import {
  createCoupon,
  validateCoupon,
  getAllCoupons,
  deleteCoupon,
} from '../controllers/couponController.js';
import { isAuthenticated, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.post('/', isAuthenticated, authorizeRoles('admin'), createCoupon);
router.post('/validate', isAuthenticated, validateCoupon);
router.get('/', isAuthenticated, authorizeRoles('admin'), getAllCoupons);
router.delete('/:id', isAuthenticated, authorizeRoles('admin'), deleteCoupon);

export default router;
