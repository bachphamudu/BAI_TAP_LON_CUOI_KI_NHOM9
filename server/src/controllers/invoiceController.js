import Invoice from '../models/Invoice.js';
import Room from '../models/Room.js';
import Contract from '../models/Contract.js';
import { ApiError } from '../middlewares/errorMiddleware.js';

export const generateBulkInvoices = async (req, res, next) => {
  try {
    const { month, readings } = req.body;
    if (!month || !Array.isArray(readings) || readings.length === 0) {
      throw new ApiError(400, 'Vui lòng chọn tháng và nhập chỉ số điện nước hợp lệ');
    }

    const errors = [];
    const created = [];

    for (const { roomId, newElec, newWater } of readings) {
      const room = await Room.findById(roomId);
      if (!room) {
        errors.push({ roomId, message: 'Phòng không tồn tại' });
        continue;
      }
      const info = { roomId, roomNumber: room.roomNumber };

      const contract = await Contract.findOne({ room: roomId, status: 'Hiệu lực' });
      if (!contract) {
        errors.push({ ...info, message: 'Phòng chưa có hợp đồng hiệu lực' });
        continue;
      }

      const e = Number(newElec);
      const w = Number(newWater);
      if (!Number.isFinite(e) || e < room.currentElec) {
        errors.push({ ...info, message: `Chỉ số điện mới (${newElec}) không được nhỏ hơn số cũ (${room.currentElec})` });
        continue;
      }
      if (!Number.isFinite(w) || w < room.currentWater) {
        errors.push({ ...info, message: `Chỉ số nước mới (${newWater}) không được nhỏ hơn số cũ (${room.currentWater})` });
        continue;
      }

      if (await Invoice.findOne({ room: roomId, month })) {
        errors.push({ ...info, message: `Phòng ${room.roomNumber} đã xuất hóa đơn tháng ${month}` });
        continue;
      }

      const totalAmount =
        room.price +
        (e - room.currentElec) * room.elecPrice +
        (w - room.currentWater) * room.waterPrice +
        room.serviceFee;

      const invoice = await Invoice.create({
        room: room._id, contract: contract._id, tenant: contract.tenant, month,
        oldElec: room.currentElec, newElec: e, elecPrice: room.elecPrice,
        oldWater: room.currentWater, newWater: w, waterPrice: room.waterPrice,
        roomPrice: room.price, serviceFee: room.serviceFee, totalAmount
      });

      room.currentElec = e;
      room.currentWater = w;
      await room.save();
      created.push(invoice);
    }

    if (errors.length > 0 && created.length === 0) {
      return res.status(400).json({ success: false, message: 'Không thể tạo hóa đơn do dữ liệu chỉ số không hợp lệ', errors });
    }
    res.status(201).json({ success: true, data: created, errors });
  } catch (error) {
    next(error);
  }
};