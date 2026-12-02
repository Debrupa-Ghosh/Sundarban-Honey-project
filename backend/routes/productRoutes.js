import express from 'express';
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
} from '../controllers/productController.js';
import { isAuthenticated, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAllProducts);
router.get('/featured', getFeaturedProducts);
router.get('/:id', getProductById);

router.post('/', isAuthenticated, authorizeRoles('admin'), createProduct);
router.put('/:id', isAuthenticated, authorizeRoles('admin'), updateProduct);
router.delete('/:id', isAuthenticated, authorizeRoles('admin'), deleteProduct);

export default router;
