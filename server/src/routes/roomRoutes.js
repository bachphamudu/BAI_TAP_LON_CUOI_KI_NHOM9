import express from 'express';
import {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  createInquiry,
  getInquiries,
  deleteInquiry,
  getAvailableRooms
} from '../controllers/roomController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/available', protect, authorize('landlord'), getAvailableRooms);
router.get('/inquiries/all', protect, authorize('landlord'), getInquiries);
router.delete('/inquiries/:inquiryId', protect, authorize('landlord'), deleteInquiry);

router.route('/')
  .get(getRooms)
  .post(protect, authorize('landlord'), createRoom);

router.route('/:id')
  .get(getRoomById)
  .put(protect, authorize('landlord'), updateRoom)
  .delete(protect, authorize('landlord'), deleteRoom);

router.post('/:id/inquire', createInquiry);

export default router;