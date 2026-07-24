import Product from '../models/Product.js';
import ErrorHandler from '../utils/ErrorHandler.js';
import ApiFeatures from '../utils/apiFeatures.js';

export const createProduct = async (req, res, next) => {
  req.body.seller = req.user.id;

  const product = await Product.create(req.body);

  res.status(201).json({
    success: true,
    product,
  });
};

export const getAllProducts = async (req, res, next) => {
  const resultPerPage = 12;
  const productCount = await Product.countDocuments();

  const apiFeatures = new ApiFeatures(Product.find(), req.query)
    .search()
    .filter()
    .sort()
    .paginate(resultPerPage);

  const products = await apiFeatures.query.populate('seller', 'name village forestZone');

  res.status(200).json({
    success: true,
    products,
    productCount,
  });
};

export const getProductById = async (req, res, next) => {
  const product = await Product.findById(req.params.id)
    .populate('seller', 'name village forestZone profilePhoto description')
    .populate({
      path: 'reviews',
      populate: { path: 'user', select: 'name profilePhoto' }
    });

  if (!product) {
    return next(new ErrorHandler('Product not found', 404));
  }

  res.status(200).json({
    success: true,
    product,
  });
};

export const updateProduct = async (req, res, next) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorHandler('Product not found', 404));
  }

  if (product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorHandler('Not authorized to update this product', 403));
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    product,
  });
};

export const deleteProduct = async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorHandler('Product not found', 404));
  }

  if (product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorHandler('Not authorized to delete this product', 403));
  }

  await product.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
};

export const getSellerProducts = async (req, res, next) => {
  const products = await Product.find({ seller: req.params.sellerId });

  res.status(200).json({
    success: true,
    products,
  });
};

export const getFeaturedProducts = async (req, res, next) => {
  const products = await Product.find().sort({ ratings: -1, numReviews: -1 }).limit(8).populate('seller', 'name');

  res.status(200).json({
    success: true,
    products,
  });
};
