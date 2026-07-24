import Wishlist from '../models/Wishlist.js';
import ErrorHandler from '../utils/ErrorHandler.js';

export const getWishlist = async (req, res, next) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  res.status(200).json({
    success: true,
    wishlist,
  });
};

export const addToWishlist = async (req, res, next) => {
  const productId = req.params.productId;

  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [productId] });
  } else {
    if (!wishlist.products.includes(productId)) {
      wishlist.products.push(productId);
      await wishlist.save();
    }
  }

  res.status(200).json({
    success: true,
    message: 'Added to wishlist',
    wishlist,
  });
};

export const removeFromWishlist = async (req, res, next) => {
  const productId = req.params.productId;

  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    return next(new ErrorHandler('Wishlist not found', 404));
  }

  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== productId.toString()
  );

  await wishlist.save();

  res.status(200).json({
    success: true,
    message: 'Removed from wishlist',
    wishlist,
  });
};
