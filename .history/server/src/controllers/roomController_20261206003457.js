import mongoose from 'mongoose';
import Room from '../models/Room.js';
import Inquiry from '../models/Inquiry.js';
import User from '../models/User.js';

const PHONE_REGEX = /^0\d{9}$/;

export const getRooms = async (req, res, next) => {
  try {
    const { search, status, minPrice, maxPrice, page = 1, limit = 6 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { roomNumber: { $regex: search, $options: 'i' } },
        { block: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) query.status = status;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Room.countDocuments(query);
    const rooms = await Room.find(query)
      .sort({ roomNumber: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      data: rooms,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404);
      throw new Error('Không tìm thấy phòng trọ');
    }

    let activeTenant = null;
    if (room.status === 'Đang thuê') {
      const activeContract = await mongoose.connection.db
        .collection('contracts')
        .findOne({ room: room._id, status: 'Hiệu lực' });

      if (activeContract && activeContract.tenant) {
        activeTenant = await User.findById(activeContract.tenant).select(
          'fullName email phone cccd dob avatar'
        );
      }
    }

    res.json({
      success: true,
      data: {
        ...room.toObject(),
        activeTenant
      }
    });
  } catch (error) {
    next(error);
  }
};

export const createRoom = async (req, res, next) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

export const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!room) {
      res.status(404);
      throw new Error('Không tìm thấy phòng trọ');
    }
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

export const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) {
      res.status(404);
      throw new Error('Không tìm thấy phòng trọ');
    }
    res.json({ success: true, message: 'Đã xóa phòng trọ' });
  } catch (error) {
    next(error);
  }
};

export const createInquiry = async (req, res, next) => {
  try {
    const { fullName, phone, message } = req.body;
    if (!fullName || !phone) {
      res.status(400);
      throw new Error('Vui lòng nhập họ tên và số điện thoại');
    }
    if (!PHONE_REGEX.test(phone)) {
      res.status(400);
      throw new Error('Số điện thoại đặt lịch phải gồm 10 chữ số và bắt đầu bằng số 0');
    }

    const inquiry = await Inquiry.create({
      room: req.params.id,
      fullName,
      phone,
      message
    });
    res.status(201).json({ success: true, data: inquiry });
  } catch (error) {
    next(error);
  }
};

export const getInquiries = async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find()
      .populate('room', 'roomNumber block price')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: inquiries });
  } catch (error) {
    next(error);
  }
};

export const deleteInquiry = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.inquiryId);
    if (!inquiry) {
      res.status(404);
      throw new Error('Không tìm thấy lịch hẹn xem phòng');
    }
    res.json({ success: true, message: 'Đã xóa khách hẹn xem phòng' });
  } catch (error) {
    next(error);
  }
};

// Danh sách phòng trống (dùng khi tạo hợp đồng)
export const getAvailableRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find({ status: 'Trống' }).sort({ roomNumber: 1 });
    res.json({ success: true, count: rooms.length, data: rooms });
  } catch (error) {
    next(error);
  }
};