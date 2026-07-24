import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ErrorHandler from '../utils/ErrorHandler.js';

export const isAuthenticated = async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    return next(new ErrorHandler('Please login to access this resource', 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    next();
  } catch (error) {
    return next(new ErrorHandler('Invalid or expired token', 401));
  }
};

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(`Role: ${req.user.role} is not allowed to access this resource`, 403)
      );
    }
    next();
  };
};

export const isVerifiedSeller = (req, res, next) => {
  if (req.user.role !== 'seller') {
    return next(new ErrorHandler('Only sellers can access this resource', 403));
  }
  if (req.user.verificationStatus !== 'verified') {
    return next(
      new ErrorHandler('Your seller account is not verified yet. Please wait for admin approval.', 403)
    );
  }
  next();
};
