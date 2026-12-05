import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    fullName: { type: String, required: [true, 'Vui lòng nhập họ tên'], trim: true },
    phone: { type: String, required: [true, 'Vui lòng nhập số điện thoại'], trim: true },
    message: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

export default mongoose.model('Inquiry', inquirySchema);