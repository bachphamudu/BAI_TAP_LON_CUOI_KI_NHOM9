import RepairRequest from '../models/RepairRequest.js';
import Contract from '../models/Contract.js';

export const getRepairs = async (req, res, next) => {
  try {
    const filter = req.user.role === 'tenant' ? { tenant: req.user._id } : {};
    const repairs = await RepairRequest.find(filter)
      .populate('room', 'roomNumber block')
      .populate('tenant', 'fullName phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: repairs });
  } catch (error) {
    next(error);
  }
};

export const createRepair = async (req, res, next) => {
  try {
    const { title, description, imageUrl } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập tiêu đề và mô tả sự cố'
      });
    }

    const activeContract = await Contract.findOne({
      tenant: req.user._id,
      status: 'Hiệu lực'
    });
    if (!activeContract) {
      return res.status(400).json({
        success: false,
        message: 'Bạn hiện không có hợp đồng thuê phòng nào có hiệu lực'
      });
    }

    const uploadedImage = req.file ? `/uploads/${req.file.filename}` : imageUrl || '';

    const repair = await RepairRequest.create({
      room: activeContract.room,
      tenant: req.user._id,
      title,
      description,
      imageUrl: uploadedImage
    });

    const populated = await RepairRequest.findById(repair._id)
      .populate('room', 'roomNumber block')
      .populate('tenant', 'fullName phone');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

export const updateRepairStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Mới', 'Đang xử lý', 'Xong'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Trạng thái không hợp lệ'
      });
    }

    const repair = await RepairRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('room', 'roomNumber block')
      .populate('tenant', 'fullName phone');

    if (!repair) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy yêu cầu sửa chữa'
      });
    }

    res.status(200).json({ success: true, data: repair });
  } catch (error) {
    next(error);
  }
};