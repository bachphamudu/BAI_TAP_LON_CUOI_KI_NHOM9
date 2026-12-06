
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

router.get('/', protect, getContracts);

router.post('/', protect, authorize('landlord'), createContract);

router.patch(
  '/:id/terminate',
  protect,
  authorize('landlord'),
  terminateContract
);

export default router;
