import express from 'express';
import {
  createReview,
  getProductReviews,
  deleteReview,
} from '../controllers/reviewController.js';
import { isAuthenticated } from '../middleware/auth.js';

const router = express.Router();

router.post('/:productId', isAuthenticated, createReview);
router.get('/:productId', getProductReviews);
router.delete('/:reviewId', isAuthenticated, deleteReview);

export default router;
