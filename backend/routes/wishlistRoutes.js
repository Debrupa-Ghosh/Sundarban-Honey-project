import express from 'express';
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from '../controllers/wishlistController.js';
import { isAuthenticated } from '../middleware/auth.js';

const router = express.Router();

router.get('/', isAuthenticated, getWishlist);
router.post('/:productId', isAuthenticated, addToWishlist);
router.delete('/:productId', isAuthenticated, removeFromWishlist);

export default router;
