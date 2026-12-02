import Razorpay from 'razorpay';
import crypto from 'crypto';
import QRCode from 'qrcode';
import ErrorHandler from '../utils/ErrorHandler.js';
import Order from '../models/Order.js';

// Helper to get active Razorpay instance if keys are configured
const getRazorpayInstance = () => {
  const key_id = process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_API_KEY;
  const key_secret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_API_SECRET;

  if (!key_id || !key_secret || key_id.includes('placeholder') || key_secret.includes('placeholder')) {
    return null;
  }

  return new Razorpay({ key_id, key_secret });
};

/**
 * @desc Get Razorpay Public Key ID
 * @route GET /api/payment/key
 */
export const getRazorpayKey = async (req, res, next) => {
  const key = process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_API_KEY || 'rzp_test_placeholder';
  const isConfigured = !key.includes('placeholder');

  res.status(200).json({
    success: true,
    key,
    isConfigured,
  });
};

/**
 * @desc Create a Razorpay Order
 * @route POST /api/payment/create-order
 */
export const createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount, currency = 'INR', receipt, notes } = req.body;

    if (!amount || Number(amount) <= 0) {
      return next(new ErrorHandler('Valid amount is required', 400));
    }

    const amountInPaise = Math.round(Number(amount) * 100);
    const receiptId = receipt || `rcpt_${Date.now()}`;
    const instance = getRazorpayInstance();

    if (instance) {
      // Official Razorpay API Call
      try {
        const order = await instance.orders.create({
          amount: amountInPaise,
          currency: currency.toUpperCase(),
          receipt: receiptId,
          notes: notes || {},
        });

        return res.status(200).json({
          success: true,
          order,
          mode: 'live',
        });
      } catch (err) {
        console.warn('Razorpay SDK order creation failed:', err.message);
        // If razorpay authentication failed (e.g. invalid test keys), provide friendly message
        return next(new ErrorHandler(`Razorpay Error: ${err.message || 'Failed to create order with Razorpay'}`, 502));
      }
    }

    // When placeholder keys are used in .env, generate a test order
    const mockOrder = {
      id: `order_test_${crypto.randomBytes(7).toString('hex')}`,
      entity: 'order',
      amount: amountInPaise,
      amount_paid: 0,
      amount_due: amountInPaise,
      currency: currency.toUpperCase(),
      receipt: receiptId,
      status: 'created',
      attempts: 0,
      notes: notes || {},
      created_at: Math.floor(Date.now() / 1000),
      isSimulation: true,
    };

    return res.status(200).json({
      success: true,
      order: mockOrder,
      mode: 'test_simulation',
      note: 'Using test simulation mode because RAZORPAY_KEY_ID is a placeholder in .env. Enter your live/test Razorpay API credentials in backend/.env for real-time live payments.',
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return next(new ErrorHandler(error.message || 'Failed to create payment order', 500));
  }
};

/**
 * @desc Verify Razorpay Payment Signature
 * @route POST /api/payment/verify
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      return next(new ErrorHandler('Payment identification details are missing', 400));
    }

    const key_secret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_API_SECRET;
    const isPlaceholder = !key_secret || key_secret.includes('placeholder');

    let isValid = false;

    if (isPlaceholder || razorpay_order_id.startsWith('order_test_') || razorpay_payment_id.startsWith('pay_test_')) {
      // Test simulation mode verification
      isValid = true;
    } else {
      // Real HMAC SHA256 Signature verification
      const body = `${razorpay_order_id}|${razorpay_payment_id}`;
      const expectedSignature = crypto
        .createHmac('sha256', key_secret)
        .update(body.toString())
        .digest('hex');

      isValid = expectedSignature === razorpay_signature;
    }

    if (!isValid) {
      return next(new ErrorHandler('Payment verification failed: Invalid Razorpay signature', 400));
    }

    // If an existing order ID was supplied or can be found by razorpayOrderId, mark it paid in real-time
    if (order_id) {
      const order = await Order.findById(order_id);
      if (order) {
        order.paymentInfo = {
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature || '',
          status: 'paid',
        };
        order.paidAt = new Date();
        order.orderStatus = 'Processing';
        await order.save({ validateBeforeSave: false });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return next(new ErrorHandler(error.message || 'Payment Verification Failed', 500));
  }
};

/**
 * @desc Real-Time Razorpay Webhook Handler
 * @route POST /api/payment/webhook
 */
export const razorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    // If webhook secret configured, verify HMAC signature
    if (webhookSecret && !webhookSecret.includes('placeholder') && signature) {
      const rawPayload = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawPayload)
        .digest('hex');

      if (expectedSignature !== signature) {
        console.warn('Invalid Razorpay Webhook signature received');
        return res.status(400).json({ status: 'failure', message: 'Invalid signature' });
      }
    }

    const event = req.body.event;
    const payload = req.body.payload;

    console.log(`[Razorpay Webhook] Received Event: ${event}`);

    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = payload.payment?.entity;
      const rzpOrderId = paymentEntity?.order_id;
      const rzpPaymentId = paymentEntity?.id;

      if (rzpOrderId) {
        const order = await Order.findOne({ 'paymentInfo.razorpayOrderId': rzpOrderId });
        if (order) {
          order.paymentInfo.status = 'paid';
          order.paymentInfo.razorpayPaymentId = rzpPaymentId;
          order.paidAt = new Date();
          order.orderStatus = 'Accepted';
          await order.save({ validateBeforeSave: false });
          console.log(`[Razorpay Webhook] Order ${order._id} automatically confirmed & updated in MongoDB!`);
        }
      }
    } else if (event === 'payment.failed') {
      const paymentEntity = payload.payment?.entity;
      const rzpOrderId = paymentEntity?.order_id;
      if (rzpOrderId) {
        const order = await Order.findOne({ 'paymentInfo.razorpayOrderId': rzpOrderId });
        if (order) {
          order.paymentInfo.status = 'failed';
          await order.save({ validateBeforeSave: false });
          console.log(`[Razorpay Webhook] Order ${order._id} marked as Payment Failed.`);
        }
      }
    }

    return res.status(200).json({ status: 'ok', received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    return res.status(500).json({ status: 'error', message: error.message });
  }
};

/**
 * @desc Generate Scannable UPI QR Code (and Razorpay payment link)
 * @route POST /api/payment/create-upi-qr
 */
export const createUpiQrCode = async (req, res, next) => {
  try {
    const { amount, receipt, notes, upiId: customUpiId } = req.body;

    if (!amount || Number(amount) <= 0) {
      return next(new ErrorHandler('Valid amount is required', 400));
    }

    const numericAmount = Number(amount);
    const amountInPaise = Math.round(numericAmount * 100);
    const orderRef = receipt || `SB${Math.floor(10000 + Math.random() * 90000)}`;

    const merchantUpi = customUpiId || process.env.MERCHANT_UPI_ID || 'sundarbanhoney@okhdfcbank';
    const merchantName = process.env.MERCHANT_NAME || 'Sundarban Honey Project';

    // Standard NPCI UPI URI string
    // upi://pay?pa={VPA}&pn={NAME}&am={AMOUNT}&cu=INR&tn={NOTE}
    const upiString = `upi://pay?pa=${merchantUpi}&pn=${encodeURIComponent(merchantName)}&am=${numericAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent('Honey Order ' + orderRef)}`;

    // Generate high quality QR code data URL
    const upiQrDataUrl = await QRCode.toDataURL(upiString, {
      width: 340,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    });

    // Also create Razorpay Order & Payment Link if Razorpay is configured
    let rzpOrderId = null;
    let paymentLinkUrl = null;
    let paymentLinkQr = null;

    const instance = getRazorpayInstance();
    if (instance) {
      try {
        const order = await instance.orders.create({
          amount: amountInPaise,
          currency: 'INR',
          receipt: `rcpt_${Date.now()}`,
          notes: notes || {},
        });
        rzpOrderId = order.id;

        const paymentLink = await instance.paymentLink.create({
          amount: amountInPaise,
          currency: 'INR',
          accept_partial: false,
          description: `Sundarban Honey Order ${orderRef}`,
          customer: {
            name: req.user?.name || 'Customer',
            email: req.user?.email || 'customer@sundarbanhoney.com',
            contact: req.user?.phone || '+919876543210',
          },
          notify: {
            sms: false,
            email: false,
          },
        });

        if (paymentLink && paymentLink.short_url) {
          paymentLinkUrl = paymentLink.short_url;
          paymentLinkQr = await QRCode.toDataURL(paymentLinkUrl, {
            width: 340,
            margin: 1,
            color: { dark: '#000000', light: '#ffffff' },
            errorCorrectionLevel: 'H',
          });
        }
      } catch (rzpErr) {
        console.warn('Razorpay order/link creation warning:', rzpErr.message);
      }
    }

    return res.status(200).json({
      success: true,
      amount: numericAmount,
      formattedAmount: numericAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
      upiId: merchantUpi,
      merchantName,
      upiString,
      upiQrDataUrl,
      orderRef,
      rzpOrderId,
      paymentLinkUrl,
      paymentLinkQr,
    });
  } catch (error) {
    console.error('Error generating UPI QR code:', error);
    return next(new ErrorHandler(error.message || 'Failed to generate QR code', 500));
  }
};

