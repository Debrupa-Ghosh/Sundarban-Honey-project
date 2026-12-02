import express from 'express';
import {
  createRazorpayOrder,
  verifyPayment,
  getRazorpayKey,
  razorpayWebhook,
  createUpiQrCode,
} from '../controllers/paymentController.js';
import { isAuthenticated } from '../middleware/auth.js';

const router = express.Router();

router.get('/key', getRazorpayKey);
router.post('/create-order', isAuthenticated, createRazorpayOrder);
router.post('/create-upi-qr', createUpiQrCode);
router.post('/verify', isAuthenticated, verifyPayment);
router.post('/webhook', razorpayWebhook);

export default router;
