import User from '../models/User.js';
import ErrorHandler from '../utils/ErrorHandler.js';
import sendEmail from '../utils/sendEmail.js';
import ApiFeatures from '../utils/apiFeatures.js';

export const getAllUsers = async (req, res, next) => {
  const resultPerPage = 12;
  const userCount = await User.countDocuments();

  const apiFeatures = new ApiFeatures(User.find(), req.query).search().filter().paginate(resultPerPage);
  
  const users = await apiFeatures.query;

  res.status(200).json({
    success: true,
    users,
    userCount,
  });
};

export const getUserById = async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorHandler(`User does not exist with Id: ${req.params.id}`, 404));
  }

  res.status(200).json({
    success: true,
    user,
  });
};

export const deleteUser = async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorHandler(`User does not exist with Id: ${req.params.id}`, 404));
  }

  await user.deleteOne();

  res.status(200).json({
    success: true,
    message: 'User deleted successfully',
  });
};

export const getPendingSellers = async (req, res, next) => {
  const sellers = await User.find({ role: 'seller', verificationStatus: 'pending' });

  res.status(200).json({
    success: true,
    sellers,
  });
};

export const verifySeller = async (req, res, next) => {
  const { status, note } = req.body;
  
  const seller = await User.findById(req.params.id);

  if (!seller) {
    return next(new ErrorHandler('Seller not found', 404));
  }

  seller.verificationStatus = status;
  if (note) seller.verificationNote = note;

  await seller.save({ validateBeforeSave: false });

  const message = `Your seller account verification status has been updated to: ${status}. \n\nNote: ${note || 'N/A'}`;
  
  try {
    await sendEmail({
      to: seller.email,
      subject: 'Seller Account Verification Status',
      html: `<p>${message}</p>`,
    });
  } catch (error) {
    console.error('Email could not be sent', error);
  }

  res.status(200).json({
    success: true,
    message: 'Seller verification status updated successfully',
  });
};

export const getAllSellers = async (req, res, next) => {
  const resultPerPage = 12;
  const sellerCount = await User.countDocuments({ role: 'seller', verificationStatus: 'verified' });
  
  const apiFeatures = new ApiFeatures(User.find({ role: 'seller', verificationStatus: 'verified' }), req.query)
    .search()
    .filter()
    .paginate(resultPerPage);

  const sellers = await apiFeatures.query;

  res.status(200).json({
    success: true,
    sellers,
    sellerCount,
  });
};

export const getSellerProfile = async (req, res, next) => {
  const seller = await User.findOne({ _id: req.params.id, role: 'seller' });

  if (!seller) {
    return next(new ErrorHandler('Seller not found', 404));
  }

  // To also get seller's products, we can fetch them here or let frontend call product route
  res.status(200).json({
    success: true,
    seller,
  });
};
