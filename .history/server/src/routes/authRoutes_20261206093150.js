import express from 'express';
import { register, login, getMe, getTenants, updateProfile } from '../controllers/authController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.get('/tenants', protect, authorize('landlord'), getTenants);

export default router;