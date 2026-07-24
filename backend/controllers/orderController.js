import Order from '../models/Order.js';
import Product from '../models/Product.js';
import ErrorHandler from '../utils/ErrorHandler.js';

export const createOrder = async (req, res, next) => {
  const {
    items,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalAmount,
    paymentInfo,
  } = req.body;

  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) return next(new ErrorHandler(`Product not found`, 404));
    
    if (product.stock < item.quantity) {
      return next(new ErrorHandler(`Insufficient stock for ${product.name}`, 400));
    }

    product.stock -= item.quantity;
    await product.save({ validateBeforeSave: false });
    
    orderItems.push({
      ...item,
      seller: product.seller,
    });
  }

  const order = await Order.create({
    items: orderItems,
    shippingAddress,
    paymentMethod,
    paymentInfo,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalAmount,
    paidAt: Date.now(),
    buyer: req.user._id,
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
