import express from 'express';
import {
  getAllUsers,
  getUserById,
  deleteUser,
  getPendingSellers,
  verifySeller,
  getAllSellers,
  getSellerProfile,
} from '../controllers/userController.js';
import { isAuthenticated, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/sellers', getAllSellers);
router.get('/sellers/pending', isAuthenticated, authorizeRoles('admin'), getPendingSellers);
router.get('/sellers/:id', getSellerProfile);
router.put('/sellers/:id/verify', isAuthenticated, authorizeRoles('admin'), verifySeller);

router.get('/', isAuthenticated, authorizeRoles('admin'), getAllUsers);
router.get('/:id', isAuthenticated, authorizeRoles('admin'), getUserById);
router.delete('/:id', isAuthenticated, authorizeRoles('admin'), deleteUser);

export default router;
