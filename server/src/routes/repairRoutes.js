import express from 'express';
import multer from 'multer';
import path from 'path';
import { getRepairs, createRepair, updateRepairStatus } from '../controllers/repairController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

const router = express.Router();

router.get('/', protect, getRepairs);
router.post('/', protect, authorize('tenant'), upload.single('image'), createRepair);
router.patch('/:id/status', protect, authorize('landlord'), updateRepairStatus);

export default router;