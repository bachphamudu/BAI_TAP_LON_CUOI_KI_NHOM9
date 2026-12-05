import express from 'express';
import { generateBulkInvoices, getInvoices, markInvoicePaid } from '../controllers/invoiceController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/bulk', protect, authorize('landlord'), generateBulkInvoices);
router.get('/', protect, getInvoices);
router.patch('/:id/pay', protect, authorize('landlord'), markInvoicePaid);

export default router;