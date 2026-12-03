
import Room from '../models/Room.js';

// Lấy danh sách phòng trống để phục vụ việc ký hợp đồng
export const getAvailableRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find({
      status: 'Trống'
    }).sort({
      block: 1,
      roomNumber: 1
    });

    res.status(200).json({
      success: true,
      count: rooms.length,
      data: rooms
    });
  } catch (error) {
    next(error);
  }
};
