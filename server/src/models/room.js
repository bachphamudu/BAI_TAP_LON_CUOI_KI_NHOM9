import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: [true, 'Vui lòng nhập số phòng'], unique: true, trim: true },
    block: { type: String, default: 'Dãy A', trim: true },
    price: { type: Number, required: [true, 'Vui lòng nhập giá thuê'], min: 0 },
    area: { type: Number, required: [true, 'Vui lòng nhập diện tích'], min: 1 },
    status: { type: String, enum: ['Trống', 'Đang thuê', 'Đang sửa'], default: 'Trống' },
    currentElec: { type: Number, default: 0, min: 0 },
    currentWater: { type: Number, default: 0, min: 0 },
    description: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Room', roomSchema);