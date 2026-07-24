import User from '../models/User.js';
import ErrorHandler from '../utils/ErrorHandler.js';
import { generateToken } from '../utils/generateToken.js';

export const register = async (req, res, next) => {
  const { name, email, password, role } = req.body;

  let verificationStatus = 'pending';
  if (role !== 'seller') {
    verificationStatus = 'verified'; // Default buyers to verified for simplicity, or omit
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    verificationStatus: role === 'seller' ? 'pending' : 'verified',
  });

  generateToken(user, 201, res);
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorHandler('Please provide email and password', 400));
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return next(new ErrorHandler('Invalid credentials', 401));
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    return next(new ErrorHandler('Invalid credentials', 401));
  }

  generateToken(user, 200, res);
};

export const logout = async (req, res, next) => {
  res.cookie('token', null, {
    expires: new Date(Date.now()),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

export const getMe = async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    user,
  });
};

export const updateProfile = async (req, res, next) => {
  const newUserData = {
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    addresses: req.body.addresses,
  };

  const user = await User.findByIdAndUpdate(req.user.id, newUserData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    user,
  });
};

export const updatePassword = async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password');

  const isMatch = await user.comparePassword(req.body.oldPassword);

  if (!isMatch) {
    return next(new ErrorHandler('Old password is incorrect', 400));
  }

  user.password = req.body.newPassword;
  await user.save();

  generateToken(user, 200, res);
};
