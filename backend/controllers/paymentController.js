import Razorpay from 'razorpay';
import crypto from 'crypto';
import ErrorHandler from '../utils/ErrorHandler.js';

export const createRazorpayOrder = async (req, res, next) => {
  const instance = new Razorpay({
    key_id: process.env.RAZORPAY_API_KEY,
    key_secret: process.env.RAZORPAY_API_SECRET,
  });

  const options = {
    amount: req.body.amount * 100, // amount in smallest currency unit (paise)
    currency: 'INR',
    receipt: `receipt_order_${Date.now()}`,
  };

  const order = await instance.orders.create(options);

  if (!order) {
    return next(new ErrorHandler('Some error occurred', 500));
  }

  res.status(200).json({
    success: true,
    order,
  });
};

export const verifyPayment = async (req, res, next) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const body = razorpay_order_id + '|' + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_API_SECRET)
    .update(body.toString())
    .digest('hex');

  const isAuthentic = expectedSignature === razorpay_signature;

  if (isAuthentic) {
    res.status(200).json({
      success: true,
      message: 'Payment Verified',
    });
  } else {
    return next(new ErrorHandler('Payment failed verification', 400));
  }
};

export const getRazorpayKey = async (req, res, next) => {
  res.status(200).json({
    success: true,
    key: process.env.RAZORPAY_API_KEY,
  });
};
