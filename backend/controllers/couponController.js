import Coupon from '../models/Coupon.js';
import ErrorHandler from '../utils/ErrorHandler.js';

export const createCoupon = async (req, res, next) => {
  const { code, discountType, discountAmount, minPurchase, validFrom, validUntil, usageLimit } = req.body;
  
  const coupon = await Coupon.create({
    code: code.toUpperCase(),
    discountType,
    discountAmount,
    minPurchase,
    validFrom,
    validUntil,
    usageLimit,
  });

  res.status(201).json({
    success: true,
    coupon,
  });
};

export const validateCoupon = async (req, res, next) => {
  const { code, orderAmount } = req.body;

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });

  if (!coupon) {
    return next(new ErrorHandler('Invalid coupon code', 400));
  }

  if (coupon.isActive === false) {
    return next(new ErrorHandler('This coupon is no longer active', 400));
  }

  const now = new Date();
  if (now < new Date(coupon.validFrom) || now > new Date(coupon.validUntil)) {
    return next(new ErrorHandler('Coupon expired or not yet valid', 400));
  }

  if (coupon.usageLimit <= coupon.usedCount) {
    return next(new ErrorHandler('Coupon usage limit reached', 400));
  }

  if (orderAmount < coupon.minPurchase) {
    return next(new ErrorHandler(`Minimum purchase amount should be ${coupon.minPurchase}`, 400));
  }

  res.status(200).json({
    success: true,
    coupon,
  });
};

export const getAllCoupons = async (req, res, next) => {
  const coupons = await Coupon.find();

  res.status(200).json({
    success: true,
    coupons,
  });
};

export const deleteCoupon = async (req, res, next) => {
  const coupon = await Coupon.findById(req.params.id);

  if (!coupon) {
    return next(new ErrorHandler('Coupon not found', 404));
  }

  await coupon.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Coupon deleted',
  });
};
