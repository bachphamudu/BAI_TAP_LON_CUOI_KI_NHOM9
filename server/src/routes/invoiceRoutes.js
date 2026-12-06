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

router.get(
  '/dashboard-stats',
  protect,
  authorize('landlord'),
  getDashboardStats
);

router.get('/', protect, getInvoices);

router.post('/bulk', protect, authorize('landlord'), createBulkInvoices);

router.patch('/:id/pay', protect, authorize('landlord'), payInvoice);

router.get('/:id', protect, getInvoiceById);

export default router;