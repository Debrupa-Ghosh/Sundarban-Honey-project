import ErrorHandler from '../utils/ErrorHandler.js';

export const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return next(new ErrorHandler('Please provide name, email and password', 400));
  }
  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new ErrorHandler('Please provide email and password', 400));
  }
  next();
};

export const validateProduct = (req, res, next) => {
  const { name, price, description, category } = req.body;
  if (!name || !price || !description || !category) {
    return next(new ErrorHandler('Please provide all required product details', 400));
  }
  next();
};
