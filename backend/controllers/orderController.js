import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import ErrorHandler from '../utils/ErrorHandler.js';

export const createOrder = async (req, res, next) => {
  const {
    items = [],
    shippingAddress,
    paymentMethod = 'Razorpay',
    itemsPrice = 0,
    taxPrice = 0,
    shippingPrice = 0,
    deliveryCharge = 0,
    discount = 0,
    totalAmount,
    totalPrice,
    paymentInfo,
    deliveryInstructions,
  } = req.body;

  if (!items || items.length === 0) {
    return next(new ErrorHandler('No order items provided', 400));
  }

  const finalDeliveryCharge = deliveryCharge || shippingPrice || 0;
  const calculatedTotal = totalPrice || totalAmount || (Number(itemsPrice) + Number(finalDeliveryCharge) - Number(discount));

  const orderItems = [];

  for (const item of items) {
    const prodId = item.product || item.id || item._id;
    let product = null;

    if (prodId && mongoose.Types.ObjectId.isValid(prodId)) {
      product = await Product.findById(prodId);
    }
    
    if (!product && item.name) {
      product = await Product.findOne({ name: new RegExp(item.name.split(' ')[0], 'i') });
    }

    if (!product) {
      product = await Product.findOne();
    }

    let sellerId = product?.seller;
    if (!sellerId) {
      const sellerUser = await User.findOne({ role: 'seller' });
      sellerId = sellerUser?._id || req.user._id;
    }

    const itemQty = Number(item.quantity || item.qty || 1);
    const itemPrice = Number(item.price || product?.price || 0);

    if (product) {
      if (product.stock >= itemQty) {
        product.stock -= itemQty;
        await product.save({ validateBeforeSave: false });
      }
    }

    orderItems.push({
      product: product?._id || new mongoose.Types.ObjectId(),
      seller: sellerId,
      name: item.name || product?.name || 'Sundarban Honey Item',
      price: itemPrice,
      quantity: itemQty,
      image: item.image || product?.image || '/assets/images/about-1.jpg',
    });
  }

  const order = await Order.create({
    buyer: req.user._id,
    items: orderItems,
    shippingAddress,
    deliveryInstructions,
    paymentMethod,
    paymentInfo: {
      razorpayOrderId: paymentInfo?.razorpayOrderId || '',
      razorpayPaymentId: paymentInfo?.razorpayPaymentId || '',
      razorpaySignature: paymentInfo?.razorpaySignature || '',
      status: paymentInfo?.status || 'paid',
    },
    itemsPrice: Number(itemsPrice),
    deliveryCharge: Number(finalDeliveryCharge),
    shippingPrice: Number(finalDeliveryCharge),
    discount: Number(discount),
    totalPrice: Number(calculatedTotal),
    totalAmount: Number(calculatedTotal),
    paidAt: paymentInfo?.status === 'paid' ? Date.now() : undefined,
    orderStatus: 'Processing',
  });

  res.status(201).json({
    success: true,
    order,
  });
};

export const getMyOrders = async (req, res, next) => {
  const orders = await Order.find({ buyer: req.user._id }).sort('-createdAt');

  res.status(200).json({
    success: true,
    orders,
  });
};

export const getOrderById = async (req, res, next) => {
  const order = await Order.findById(req.params.id)
    .populate('buyer', 'name email')
    .populate('items.product', 'name price image')
    .populate('items.seller', 'name email phone');

  if (!order) {
    return next(new ErrorHandler('Order not found', 404));
  }

  // Check if buyer, or seller involved, or admin
  const isBuyer = order.buyer._id.toString() === req.user._id.toString();
  const isSeller = order.items.some((item) => item.seller._id.toString() === req.user._id.toString());
  const isAdmin = req.user.role === 'admin';

  if (!isBuyer && !isSeller && !isAdmin) {
    return next(new ErrorHandler('Not authorized to view this order', 403));
  }

  res.status(200).json({
    success: true,
    order,
  });
};

export const getSellerOrders = async (req, res, next) => {
  const orders = await Order.find({ 'items.seller': req.user._id })
    .populate('buyer', 'name email')
    .sort('-createdAt');

  const sellerOrders = orders.map(order => {
    const sellerItems = order.items.filter(item => item.seller.toString() === req.user._id.toString());
    return {
      ...order._doc,
      items: sellerItems
    };
  });

  res.status(200).json({
    success: true,
    orders: sellerOrders,
  });
};

export const updateOrderStatus = async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new ErrorHandler('Order not found', 404));
  }

  if (order.orderStatus === 'Delivered') {
    return next(new ErrorHandler('You have already delivered this order', 400));
  }

  order.orderStatus = req.body.status;

  if (req.body.status === 'Delivered') {
    order.deliveredAt = Date.now();
  }

  await order.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    order,
  });
};

export const cancelOrder = async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new ErrorHandler('Order not found', 404));
  }

  if (order.buyer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ErrorHandler('Not authorized', 403));
  }

  if (order.orderStatus !== 'Processing') {
    return next(new ErrorHandler('You cannot cancel this order now', 400));
  }

  order.orderStatus = 'Cancelled';

  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (product) {
      product.stock += item.quantity;
      await product.save({ validateBeforeSave: false });
    }
  }

  await order.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully',
  });
};

export const getAllOrders = async (req, res, next) => {
  const orders = await Order.find().populate('buyer', 'name').sort('-createdAt');

  let totalAmount = 0;
  orders.forEach((order) => {
    totalAmount += order.totalAmount;
  });

  res.status(200).json({
    success: true,
    totalAmount,
    orders,
  });
};

export const getOrderStats = async (req, res, next) => {
  const totalRevenueData = await Order.aggregate([
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalAmount' },
        count: { $sum: 1 },
      },
    },
  ]);

  const monthlyData = await Order.aggregate([
    {
      $group: {
        _id: { $month: '$createdAt' },
        revenue: { $sum: '$totalAmount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalRevenue: totalRevenueData[0]?.totalRevenue || 0,
      totalOrders: totalRevenueData[0]?.count || 0,
      monthlyData,
    },
  });
};
