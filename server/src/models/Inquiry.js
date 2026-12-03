
import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    guestName: { type: String, required: true, trim: true },
    guestPhone: { type: String, required: true, trim: true },
    message: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Inquiry', inquirySchema);
