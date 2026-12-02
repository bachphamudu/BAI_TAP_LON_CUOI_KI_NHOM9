
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError } from './errorMiddleware.js';

// Kiểm tra người dùng đã đăng nhập hay chưa
export const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(
        new ApiError(401, 'Bạn chưa đăng nhập, vui lòng cung cấp token')
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return next(
        new ApiError(401, 'Người dùng không còn tồn tại')
      );
    }

    req.user = user;
    next();
  } catch (error) {
    next(
      new ApiError(401, 'Token không hợp lệ hoặc đã hết hạn')
    );
  }
};

// Kiểm tra quyền của người dùng
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new ApiError(403, 'Bạn không có quyền thực hiện thao tác này')
      );
    }

    next();
  };
};
