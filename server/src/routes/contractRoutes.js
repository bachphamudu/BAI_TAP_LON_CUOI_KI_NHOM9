
import express from 'express';

import {
  getContracts,
  createContract,
  terminateContract
} from '../controllers/contractController.js';

import {
  protect,
  authorize
} from '../middlewares/authMiddleware.js';

const router = express.Router();

// Lấy danh sách hợp đồng
router.get('/', protect, getContracts);

// Tạo hợp đồng mới - chỉ chủ trọ
router.post('/', protect, authorize('landlord'), createContract);

// Kết thúc hợp đồng - chỉ chủ trọ
router.patch(
  '/:id/terminate',
  protect,
  authorize('landlord'),
  terminateContract
);

export default router;
