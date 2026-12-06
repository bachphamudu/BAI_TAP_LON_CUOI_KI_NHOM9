import mongoose from 'mongoose';
import Contract from '../models/Contract.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import Inquiry from '../models/Inquiry.js';
import { ApiError } from '../middlewares/errorMiddleware.js';

// Lấy danh sách hợp đồng
export const getContracts = async (req, res, next) => {
  try {
    // Người thuê chỉ được xem hợp đồng của chính mình
    const filter =
      req.user.role === 'tenant'
        ? { tenant: req.user._id }
        : {};

    const contracts = await Contract.find(filter)
      .populate(
        'room',
        'roomNumber block price area status elecPrice waterPrice serviceFee currentElec currentWater'
      )
      .populate('tenant', 'fullName email phone cccd')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: contracts.length,
      data: contracts
    });
  } catch (error) {
    next(error);
  }
};

// Tạo hợp đồng mới
export const createContract = async (req, res, next) => {
  try {
    const { roomId, tenantId, startDate, endDate, deposit } = req.body;

    // Kiểm tra dữ liệu đầu vào
    if (!roomId || !tenantId || !startDate || !endDate || deposit === undefined) {
      throw new ApiError(400, 'Vui lòng nhập đầy đủ thông tin hợp đồng');
    }

    // Kiểm tra định dạng ObjectId
    if (
      !mongoose.isValidObjectId(roomId) ||
      !mongoose.isValidObjectId(tenantId)
    ) {
      throw new ApiError(400, 'ID phòng hoặc ID người thuê không hợp lệ');
    }

    // Kiểm tra ngày hợp đồng
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      throw new ApiError(400, 'Ngày kết thúc phải sau ngày bắt đầu');
    }

    // Kiểm tra tiền đặt cọc
    const depositAmount = Number(deposit);

    if (!Number.isFinite(depositAmount) || depositAmount < 0) {
      throw new ApiError(400, 'Tiền đặt cọc phải là số không âm');
    }

    // Kiểm tra phòng
    const room = await Room.findById(roomId);

    if (!room) {
      throw new ApiError(404, 'Không tìm thấy phòng');
    }

    // Kiểm tra người thuê
    const tenant = await User.findById(tenantId);

    if (!tenant) {
      throw new ApiError(404, 'Không tìm thấy người thuê');
    }

    if (tenant.role !== 'tenant') {
      throw new ApiError(400, 'Tài khoản được chọn không phải người thuê');
    }

    // Không cho phép ký hợp đồng nếu phòng chưa sẵn sàng
    const activeContract = await Contract.findOne({
      room: roomId,
      status: 'Hiệu lực'
    });

    if (activeContract || room.status !== 'Trống') {
      throw new ApiError(
        409,
        'Phòng này đang có hợp đồng hiệu lực hoặc chưa sẵn sàng cho thuê'
      );
    }

    // Tạo hợp đồng
    const contract = await Contract.create({
      room: roomId,
      tenant: tenantId,
      startDate: start,
      endDate: end,
      deposit: depositAmount,
      status: 'Hiệu lực'
    });

    // Chuyển trạng thái phòng sang Đang thuê
    room.status = 'Đang thuê';
    await room.save();

    // Xóa lịch hẹn xem phòng của người thuê vừa ký hợp đồng
    const deletedInquiries = await Inquiry.deleteMany({
      room: roomId,
      fullName: tenant.fullName,
      phone: tenant.phone
});

    // Lấy thông tin hợp đồng sau khi tạo
    const populatedContract = await Contract.findById(contract._id)
      .populate('room', 'roomNumber block price')
      .populate('tenant', 'fullName email phone cccd');

    res.status(201).json({
      success: true,
      message: 'Tạo hợp đồng thành công',
      data: populatedContract
    });
  } catch (error) {
    // Xử lý trường hợp MongoDB phát hiện hợp đồng trùng phòng
    if (error.code === 11000) {
      return next(
        new ApiError(409, 'Phòng này đã có hợp đồng đang có hiệu lực')
      );
    }

    next(error);
  }
};

// Kết thúc hợp đồng
export const terminateContract = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, 'ID hợp đồng không hợp lệ');
    }

    const contract = await Contract.findById(id);

    if (!contract) {
      throw new ApiError(404, 'Không tìm thấy hợp đồng');
    }

    if (contract.status === 'Đã kết thúc') {
      throw new ApiError(400, 'Hợp đồng này đã kết thúc trước đó');
    }

    // Cập nhật trạng thái hợp đồng
    contract.status = 'Đã kết thúc';
    await contract.save();

    // Chuyển trạng thái phòng về Trống
    const room = await Room.findById(contract.room);

    if (room) {
      room.status = 'Trống';
      await room.save();
    }

    res.status(200).json({
      success: true,
      message: 'Kết thúc hợp đồng thành công',
      data: contract
    });
  } catch (error) {
    next(error);
  }
};