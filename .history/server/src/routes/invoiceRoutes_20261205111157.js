
import express from 'express';
import { getDashboardStats } from '../controllers/invoiceController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// API lấy dữ liệu thống kê cho Dashboard
// Chỉ chủ trọ đã đăng nhập mới được truy cập
router.get(
  '/dashboard-stats',
  protect,
  authorize('landlord'),
  getDashboardStats
);

export default router;
