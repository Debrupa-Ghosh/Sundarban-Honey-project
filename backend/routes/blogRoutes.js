import express from 'express';
import {
  createBlog,
  getAllBlogs,
  getBlogBySlug,
  updateBlog,
  deleteBlog,
} from '../controllers/blogController.js';
import { isAuthenticated, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.post('/', isAuthenticated, authorizeRoles('admin'), createBlog);
router.get('/', getAllBlogs);
router.get('/:slug', getBlogBySlug);
router.put('/:id', isAuthenticated, authorizeRoles('admin'), updateBlog);
router.delete('/:id', isAuthenticated, authorizeRoles('admin'), deleteBlog);

export default router;
