
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Xử lý khi người dùng truy cập API không tồn tại
export const notFound = (req, res, next) => {
  next(
    new ApiError(
      404,
      `Không tìm thấy đường dẫn: ${req.originalUrl}`
    )
  );
};

// Middleware xử lý lỗi tập trung
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Lỗi hệ thống nội bộ';

  // Lỗi trùng dữ liệu có trường unique
  if (err.code === 11000) {
    statusCode = 400;
    message = 'Dữ liệu đã tồn tại trong hệ thống';
  }

  // Lỗi kiểm tra dữ liệu Mongoose
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  // Lỗi định dạng ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Định dạng ID không hợp lệ';
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};
