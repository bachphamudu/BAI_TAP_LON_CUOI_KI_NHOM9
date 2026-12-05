import express from 'express';
import {
  getNotifications,
  createNotification,
  deleteNotification
} from '../controllers/notificationController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getNotifications);                                  
router.post('/', protect, authorize('landlord'), createNotification);        
router.delete('/:id', protect, authorize('landlord'), deleteNotification);   

export default router;