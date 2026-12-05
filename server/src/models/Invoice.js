
import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema(
  {
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', required: true },
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    month: { type: String, required: true },
    oldElec: { type: Number, required: true, min: 0 },
    newElec: { type: Number, required: true, min: 0 },
    elecPrice: { type: Number, required: true },
    oldWater: { type: Number, required: true, min: 0 },
    newWater: { type: Number, required: true, min: 0 },
    waterPrice: { type: Number, required: true },
    roomPrice: { type: Number, required: true },
    serviceFee: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Chưa thu', 'Đã thu'],
      default: 'Chưa thu'
    }
  },
  { timestamps: true }
);

invoiceSchema.index({ room: 1, month: 1 }, { unique: true });

export default mongoose.model('Invoice', invoiceSchema);
