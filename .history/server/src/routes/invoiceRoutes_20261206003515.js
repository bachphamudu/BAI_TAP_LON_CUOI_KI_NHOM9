import express from 'express';
import {
  getDashboardStats,
  getInvoices,
  getInvoiceById,
  payInvoice,
  createBulkInvoices
} from '../controllers/invoiceController.js';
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

// Danh sách hóa đơn (chủ trọ: tất cả, người thuê: của mình)
router.get('/', protect, getInvoices);

// Xuất hóa đơn hàng loạt - chỉ chủ trọ
router.post('/bulk', protect, authorize('landlord'), createBulkInvoices);

// Xác nhận thu tiền - chỉ chủ trọ
router.patch('/:id/pay', protect, authorize('landlord'), payInvoice);

// Chi tiết hóa đơn (đặt SAU '/dashboard-stats' để không bị '/:id' bắt nhầm)
router.get('/:id', protect, getInvoiceById);

export default router;