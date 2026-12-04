import mongoose from 'mongoose';
const repairRequestSchema = new mongoose.Schema(
    {
        room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true }, 
        tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
        title: {type: String, required: true, trim: true }, 
        description: { type: String, required: true, trim: true }, 
        imageUrl: { type: String, default: '' },
        status: {
            type: String,
            enum: ['Mới', 'Đang xử lý', 'Xong'],
            default: 'Mới'
        }
    },
    { timestamps: true }
);
export default mongoose.model('RepairRequest', repairRequestSchema);