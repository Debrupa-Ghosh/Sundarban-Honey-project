import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import ErrorHandler from '../utils/ErrorHandler.js';

export const createReview = async (req, res, next) => {
  const { rating, comment } = req.body;
  const productId = req.params.productId;
  const userId = req.user._id;

  // Check for verified purchase
  const hasPurchased = await Order.findOne({
    buyer: userId,
    'items.product': productId,
    orderStatus: 'Delivered', // Only allow review if delivered
  });

  if (!hasPurchased) {
    return next(new ErrorHandler('You must purchase and receive this product to review it', 400));
  }

  const existingReview = await Review.findOne({ product: productId, user: userId });

  if (existingReview) {
    existingReview.rating = Number(rating);
    existingReview.comment = comment;
    await existingReview.save();
  } else {
    await Review.create({
      user: userId,
      product: productId,
      rating: Number(rating),
      comment,
    });
  }

  // Recalculate ratings
  const reviews = await Review.find({ product: productId });
  const numReviews = reviews.length;
  const avgRating = reviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;

  await Product.findByIdAndUpdate(productId, {
    ratings: avgRating,
    numReviews,
  });

  res.status(201).json({
    success: true,
    message: 'Review added successfully',
  });
};

export const getProductReviews = async (req, res, next) => {
  const reviews = await Review.find({ product: req.params.productId }).populate('user', 'name profilePhoto');

  res.status(200).json({
    success: true,
    reviews,
  });
};

export const deleteReview = async (req, res, next) => {
  const review = await Review.findById(req.params.reviewId);

  if (!review) {
    return next(new ErrorHandler('Review not found', 404));
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new ErrorHandler('Not authorized', 403));
  }

  const productId = review.product;
  await review.deleteOne();

  // Recalculate ratings
  const reviews = await Review.find({ product: productId });
  let numReviews = reviews.length;
  let avgRating = 0;
  
  if (numReviews > 0) {
    avgRating = reviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;
  }

  await Product.findByIdAndUpdate(productId, {
    ratings: avgRating,
    numReviews,
  });

  res.status(200).json({
    success: true,
    message: 'Review deleted',
  });
};
