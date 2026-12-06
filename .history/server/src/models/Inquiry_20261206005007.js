import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    message: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Inquiry', inquirySchema);