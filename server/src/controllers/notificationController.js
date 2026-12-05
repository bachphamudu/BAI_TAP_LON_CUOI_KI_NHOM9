import Notification, { NOTIFICATION_TYPES } from '../models/Notification.js';
import { ApiError } from '../middlewares/errorMiddleware.js';

export const getNotifications = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;

    const notifications = await Notification.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: notifications });
  } catch (error) {
    next(error);
  }
};

export const createNotification = async (req, res, next) => {
  try {
    const { title, content, type } = req.body;

    if (!title?.trim() || !content?.trim()) {
      throw new ApiError(400, 'Vui lòng nhập tiêu đề và nội dung thông báo');
    }
    if (type && !NOTIFICATION_TYPES.includes(type)) {
      throw new ApiError(400, 'Loại thông báo không hợp lệ');
    }

    const notification = await Notification.create({ title, content, type });
    res.status(201).json({ success: true, data: notification });
  } catch (error) {
    next(error);
  }
};

export const deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id);
    if (!notification) {
      throw new ApiError(404, 'Không tìm thấy thông báo');
    }
    res.status(200).json({ success: true, message: 'Đã xóa thông báo' });
  } catch (error) {
    next(error);
  }
};