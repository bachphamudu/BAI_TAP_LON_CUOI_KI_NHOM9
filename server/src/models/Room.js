
import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true, unique: true, trim: true },
    block: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    area: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['Trống', 'Đang thuê', 'Đang sửa'],
      default: 'Trống'
    },
    elecPrice: { type: Number, default: 3500 },
    waterPrice: { type: Number, default: 20000 },
    serviceFee: { type: Number, default: 150000 },
    currentElec: { type: Number, default: 0, min: 0 },
    currentWater: { type: Number, default: 0, min: 0 },
    description: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Room', roomSchema);
