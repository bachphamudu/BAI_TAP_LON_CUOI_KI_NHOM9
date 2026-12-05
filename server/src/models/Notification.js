import mongoose from 'mongoose';

export const NOTIFICATION_TYPES = ['Cắt điện/nước', 'Nội quy', 'Nhắc đóng tiền', 'Khác'];

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    type: { type: String, enum: NOTIFICATION_TYPES, default: 'Khác' }
  },
  { timestamps: { createdAt: true, updatedAt: false } } 
);

export default mongoose.model('Notification', notificationSchema);