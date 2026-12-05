
import mongoose from 'mongoose';

const contractSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Hợp đồng phải có phòng thuê']
    },
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Hợp đồng phải có người thuê']
    },
    startDate: {
      type: Date,
      required: [true, 'Vui lòng nhập ngày bắt đầu hợp đồng']
    },
    endDate: {
      type: Date,
      required: [true, 'Vui lòng nhập ngày kết thúc hợp đồng'],
      validate: {
        validator(value) {
          return !this.startDate || value > this.startDate;
        },
        message: 'Ngày kết thúc phải sau ngày bắt đầu'
      }
    },
    deposit: {
      type: Number,
      required: [true, 'Vui lòng nhập tiền đặt cọc'],
      min: [0, 'Tiền đặt cọc không được âm']
    },
    status: {
      type: String,
      enum: ['Hiệu lực', 'Đã kết thúc'],
      default: 'Hiệu lực'
    }
  },
  { timestamps: true }
);

// Mỗi phòng chỉ được có một hợp đồng còn hiệu lực
contractSchema.index(
  { room: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'Hiệu lực' }
  }
);

export default mongoose.model('Contract', contractSchema);
