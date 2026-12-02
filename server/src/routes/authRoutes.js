
import express from 'express';
import { register, login, getMe, getTenants } from '../controllers/authController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/tenants', protect, authorize('landlord'), getTenants);

export default router;
