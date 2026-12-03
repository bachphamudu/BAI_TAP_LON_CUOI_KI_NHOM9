import express from 'express';
import { generateBulkInvoices } from '../controllers/invoiceController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/bulk', protect, authorize('landlord'), generateBulkInvoices);

export default router;