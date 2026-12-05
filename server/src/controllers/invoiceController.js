
import Invoice from '../models/Invoice.js';
import Room from '../models/Room.js';

// Thống kê dữ liệu cho Dashboard
export const getDashboardStats = async (req, res, next) => {
  try {
    const [roomStats, monthlyRevenue, unpaidInvoices] = await Promise.all([
      // 1. Thống kê số lượng phòng theo trạng thái
      Room.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),

      // 2. Thống kê doanh thu theo tháng
      Invoice.aggregate([
        {
          $match: {
            status: 'Đã thu'
          }
        },
        {
          $group: {
            _id: '$month',
            totalRevenue: { $sum: '$totalAmount' },
            invoiceCount: { $sum: 1 }
          }
        },
        {
          $sort: {
            _id: 1
          }
        }
      ]),

      // 3. Lấy danh sách hóa đơn chưa thanh toán
      // Sử dụng $lookup để lấy thông tin phòng và người thuê
      Invoice.aggregate([
        {
          $match: {
            status: 'Chưa thu'
          }
        },
        {
          $lookup: {
            from: 'rooms',
            localField: 'room',
            foreignField: '_id',
            as: 'roomInfo'
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'tenant',
            foreignField: '_id',
            as: 'tenantInfo'
          }
        },
        {
          $unwind: '$roomInfo'
        },
        {
          $unwind: '$tenantInfo'
        },
        {
          $project: {
            _id: 1,
            month: 1,
            totalAmount: 1,
            roomNumber: '$roomInfo.roomNumber',
            block: '$roomInfo.block',
            tenantName: '$tenantInfo.fullName',
            tenantPhone: '$tenantInfo.phone'
          }
        },
        {
          $sort: {
            month: 1
          }
        }
      ])
    ]);

    // 4. Chuẩn hóa thống kê phòng
    // Đảm bảo các chỉ số luôn có giá trị, kể cả khi bằng 0
    const roomSummary = {
      totalRooms: roomStats.reduce(
        (sum, room) => sum + room.count,
        0
      ),
      vacantRooms:
        roomStats.find((room) => room._id === 'Trống')?.count || 0,
      occupiedRooms:
        roomStats.find((room) => room._id === 'Đang thuê')?.count || 0,
      repairingRooms:
        roomStats.find((room) => room._id === 'Đang sửa')?.count || 0
    };

    // 5. Trả kết quả thống kê về frontend
    res.status(200).json({
      success: true,
      data: {
        roomStats: roomSummary,
        monthlyRevenue,
        unpaidInvoices
      }
    });
  } catch (error) {
    next(error);
  }
};
