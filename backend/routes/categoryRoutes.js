import express from 'express';
import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { isAuthenticated, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.post('/', isAuthenticated, authorizeRoles('admin'), createCategory);
router.get('/', getAllCategories);
router.get('/:id', getCategoryById);
router.put('/:id', isAuthenticated, authorizeRoles('admin'), updateCategory);
router.delete('/:id', isAuthenticated, authorizeRoles('admin'), deleteCategory);

export default router;
