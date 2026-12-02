import Product from '../models/Product.js';
import ErrorHandler from '../utils/ErrorHandler.js';
import ApiFeatures from '../utils/apiFeatures.js';

export const createProduct = async (req, res, next) => {
  if (req.user) {
    req.body.seller = req.user.id;
  }

  // Support description alias from MERN84 'details'
  if (!req.body.description && req.body.details) {
    req.body.description = req.body.details;
  }
  if (!req.body.description) {
    req.body.description = req.body.name || 'Pure wild Sundarban honey';
  }

  // Support images array or simple image string from MERN84 'pimg'
  if (!req.body.images || !Array.isArray(req.body.images) || req.body.images.length === 0) {
    const imgUrl = req.body.image || req.body.pimg || '/assets/images/about-1.jpg';
    req.body.images = [{ public_id: 'default', url: imgUrl }];
  }

  const product = await Product.create(req.body);

  res.status(201).json({
    success: true,
    product,
  });
};

export const getAllProducts = async (req, res, next) => {
  const resultPerPage = req.query.limit ? Number(req.query.limit) : 50;
  const productCount = await Product.countDocuments();

  const apiFeatures = new ApiFeatures(Product.find(), req.query)
    .search()
    .filter()
    .sort()
    .paginate(resultPerPage);

  const products = await apiFeatures.query
    .populate('category', 'name description')
    .populate('seller', 'name village forestZone');

  res.status(200).json({
    success: true,
    products,
    productCount,
  });
};

export const getProductById = async (req, res, next) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name description')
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

  if (product.seller && req.user && product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorHandler('Not authorized to update this product', 403));
  }

  if (req.body.details && !req.body.description) {
    req.body.description = req.body.details;
  }
  if (req.body.image || req.body.pimg) {
    const imgUrl = req.body.image || req.body.pimg;
    req.body.images = [{ public_id: 'updated', url: imgUrl }];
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

  if (product.seller && req.user && product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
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
