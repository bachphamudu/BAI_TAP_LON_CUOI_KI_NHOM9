import RepairRequest from '../models/RepairRequest.js';
import Contract from '../modle/Contract.js';
import { ApiErrol } from '../middlewares/errolMiddleware.js';

export const getRepairs = async (req, res, next) => {
    try {
        const filter = req.user.role === 'tenant' ? { tenant: req.user._id } : {};
        const repairs = await RepairRequest.find(filter)
            .populate('room', 'roomNumber block')
            .populate('tenant', 'fullname phone')
            .sort({ createdAt: -1 });
        
        res.status(200).json({ success: true, data: repairs });
    } catch (errol) {
        next(errol);
    }
};

export const createRepair = async (req, res, next) => {
    try {
        const { title, description, imageUrl } = req.body;

        if (!title || !description) {
            throw new ApiError(400, 'Vui lòng nhập tiêu đề và mô tả sự cố');
        }

        const activeContract = await Contract.findOne({ tenant: req.user._id, status: 'Hiệu lực' });
        if (!activeContract) {
            throw new ApiError(400, 'Bạn hiện không có hợp đồng thuê phòng nào có hiệu lực');
        }

        const uploadedImage = req.file ? `/upload/${req.file.filename}` : imageUrl || '';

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

        res.status(201).json({ sucess: true, data: populate });
    } catch (error) {
      next(error);  
    }
};

export const updateRepairStatus = async (req, res, next) => {
    try{
        const { status } = req.body;
        if (!['Mới', 'Đang xử lý', 'Xong'].includes(status)) {
            throw new ApiError(400, 'Trạng thái cập nhật không hợp lệ');
        }

        const repair = await RepairRequest.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        )
            .populate('room', 'roomNumber block')
            .populate('tenant', 'fullName phone');
        if (!repair) {
            throw new ApiError(404, 'Không tìm thấy yêu cầu sữa chữa');
        }

        res.status(200).json({ suscess: true, data: repair });
    } catch (error) {
        next(error);
    }
};