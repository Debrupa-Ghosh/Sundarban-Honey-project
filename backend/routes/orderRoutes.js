import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getSellerOrders,
  updateOrderStatus,
  cancelOrder,
  getAllOrders,
  getOrderStats,
} from '../controllers/orderController.js';
import { isAuthenticated, isVerifiedSeller, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.post('/', isAuthenticated, createOrder);
router.get('/my', isAuthenticated, getMyOrders);
router.get('/seller', isAuthenticated, isVerifiedSeller, getSellerOrders);
router.get('/admin/all', isAuthenticated, authorizeRoles('admin'), getAllOrders);
router.get('/admin/stats', isAuthenticated, authorizeRoles('admin'), getOrderStats);
router.get('/:id', isAuthenticated, getOrderById);
router.put('/:id/status', isAuthenticated, isVerifiedSeller, updateOrderStatus);
router.put('/:id/cancel', isAuthenticated, cancelOrder);

export default router;
