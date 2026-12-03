
import express from 'express';
import { getAvailableRooms } from '../controllers/roomController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Lấy danh sách phòng trống - chỉ chủ trọ được truy cập
router.get(
  '/available',
  protect,
  authorize('landlord'),
  getAvailableRooms
);

export default router;
