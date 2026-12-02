import Category from '../models/Category.js';
import ErrorHandler from '../utils/ErrorHandler.js';

export const createCategory = async (req, res, next) => {
  if (!req.body.name) {
    req.body.name = req.body.category || req.body.catname;
  }
  const category = await Category.create(req.body);

  res.status(201).json({
    success: true,
    category,
    msg: "Category added",
  });
};

export const getAllCategories = async (req, res, next) => {
  const categories = await Category.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    categories,
  });
};

export const getCategoryById = async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new ErrorHandler('Category not found', 404));
  }

  res.status(200).json({
    success: true,
    category,
  });
};

export const updateCategory = async (req, res, next) => {
  let category = await Category.findById(req.params.id);

  if (!category) {
    return next(new ErrorHandler('Category not found', 404));
  }

  if (!req.body.name) {
    req.body.name = req.body.category || req.body.catname;
  }

  category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    category,
    msg: "Updated",
  });
};

export const deleteCategory = async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new ErrorHandler('Category not found', 404));
  }

  await category.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Category deleted',
    msg: "Deleted",
  });
};
