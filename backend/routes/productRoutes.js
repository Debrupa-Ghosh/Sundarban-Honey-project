import express from 'express';
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getSellerProducts,
  getFeaturedProducts,
} from '../controllers/productController.js';
import { isAuthenticated, isVerifiedSeller } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAllProducts);
router.get('/featured', getFeaturedProducts);
router.get('/seller/:sellerId', getSellerProducts);
router.get('/:id', getProductById);

router.post('/', isAuthenticated, isVerifiedSeller, createProduct);
router.put('/:id', isAuthenticated, isVerifiedSeller, updateProduct);
router.delete('/:id', isAuthenticated, deleteProduct);

export default router;
