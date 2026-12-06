import Invoice from '../models/Invoice.js';
import Room from '../models/Room.js';
import Contract from '../models/Contract.js';
import { ApiError } from '../middlewares/errorMiddleware.js';
import mongoose from 'mongoose';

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

// Tháng (YYYY-MM) bắt đầu của hợp đồng, tính theo ngày ký ghi trong hợp đồng
const startMonthOf = (contract) => contract.startDate.toISOString().slice(0, 7);

// Điều kiện lọc hóa đơn mà người thuê được phép xem:
// chỉ hóa đơn thuộc hợp đồng của chính họ VÀ từ tháng bắt đầu vào ở trở đi
const tenantInvoiceFilter = async (tenantId) => {
  const contracts = await Contract.find({ tenant: tenantId }).select('startDate');

  // Chưa có hợp đồng nào -> không thấy hóa đơn nào
  if (contracts.length === 0) return { _id: { $in: [] } };

  return {
    $or: contracts.map((c) => ({
      contract: c._id,
      month: { $gte: startMonthOf(c) }
    }))
  };
};

const populateInvoice = (query) =>
  query
    .populate('room', 'roomNumber block')
    .populate('tenant', 'fullName email phone');

// Danh sách hóa đơn: chủ trọ xem tất cả, người thuê chỉ xem của mình
export const getInvoices = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'tenant') {
      Object.assign(filter, await tenantInvoiceFilter(req.user._id));
    }
    if (req.query.status) filter.status = req.query.status;

    const invoices = await populateInvoice(
      Invoice.find(filter).sort({ month: -1, createdAt: -1 })
    );

    res.json({ success: true, count: invoices.length, data: invoices });
  } catch (error) {
    next(error);
  }
};

// Chi tiết một hóa đơn
export const getInvoiceById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new ApiError(400, 'ID hóa đơn không hợp lệ');
    }

    // Người thuê chỉ xem được hóa đơn thuộc hợp đồng của mình, từ ngày bắt đầu vào ở
    const filter = { _id: req.params.id };
    if (req.user.role === 'tenant') {
      Object.assign(filter, await tenantInvoiceFilter(req.user._id));
    }

    const invoice = await populateInvoice(Invoice.findOne(filter));
    if (!invoice) throw new ApiError(404, 'Không tìm thấy hóa đơn');

    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// Xác nhận đã thu tiền
export const payInvoice = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new ApiError(400, 'ID hóa đơn không hợp lệ');
    }

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) throw new ApiError(404, 'Không tìm thấy hóa đơn');
    if (invoice.status === 'Đã thu') {
      throw new ApiError(400, 'Hóa đơn này đã được thu tiền');
    }

    invoice.status = 'Đã thu';
    await invoice.save();

    res.json({ success: true, message: 'Đã xác nhận thu tiền', data: invoice });
  } catch (error) {
    next(error);
  }
};

// Xuất hóa đơn hàng loạt: body { month: 'YYYY-MM', readings: [{ roomId, newElec, newWater }] }
export const createBulkInvoices = async (req, res, next) => {
  try {
    const { month, readings } = req.body;

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month || '')) {
      throw new ApiError(400, 'Kỳ hóa đơn không hợp lệ (định dạng YYYY-MM)');
    }
    if (!Array.isArray(readings) || readings.length === 0) {
      throw new ApiError(400, 'Chưa có chỉ số điện nước nào để xuất hóa đơn');
    }

    const created = [];
    const errors = [];

    for (const item of readings) {
      const { roomId, newElec, newWater } = item;
      const reject = (message) => errors.push({ roomId, message });

      if (!mongoose.isValidObjectId(roomId)) {
        reject('ID phòng không hợp lệ');
        continue;
      }

      const room = await Room.findById(roomId);
      if (!room) {
        reject('Không tìm thấy phòng');
        continue;
      }

      const elec = Number(newElec);
      const water = Number(newWater);
      if (!Number.isFinite(elec) || !Number.isFinite(water)) {
        reject('Chỉ số điện nước không hợp lệ');
        continue;
      }
      if (elec < room.currentElec) {
        reject(`Số điện mới phải >= ${room.currentElec}`);
        continue;
      }
      if (water < room.currentWater) {
        reject(`Số nước mới phải >= ${room.currentWater}`);
        continue;
      }

      const contract = await Contract.findOne({ room: room._id, status: 'Hiệu lực' });
      if (!contract) {
        reject('Phòng chưa có hợp đồng còn hiệu lực');
        continue;
      }

      // Không xuất hóa đơn cho kỳ trước ngày bắt đầu hợp đồng
      if (month < startMonthOf(contract)) {
        reject(`Hợp đồng bắt đầu từ tháng ${startMonthOf(contract)}, không thể xuất hóa đơn tháng ${month}`);
        continue;
      }

      if (await Invoice.exists({ room: room._id, month })) {
        reject(`Phòng đã có hóa đơn tháng ${month}`);
        continue;
      }

      const totalAmount =
        room.price +
        (elec - room.currentElec) * room.elecPrice +
        (water - room.currentWater) * room.waterPrice +
        room.serviceFee;

      const invoice = await Invoice.create({
        room: room._id,
        contract: contract._id,
        tenant: contract.tenant,
        month,
        oldElec: room.currentElec,
        newElec: elec,
        elecPrice: room.elecPrice,
        oldWater: room.currentWater,
        newWater: water,
        waterPrice: room.waterPrice,
        roomPrice: room.price,
        serviceFee: room.serviceFee,
        totalAmount
      });

      // Chốt chỉ số mới làm mốc cho kỳ sau
      room.currentElec = elec;
      room.currentWater = water;
      await room.save();

      created.push(invoice);
    }

    if (created.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Không có hóa đơn nào được xuất',
        errors
      });
    }

    res.status(201).json({ success: true, data: created, errors });
  } catch (error) {
    next(error);
  }
};