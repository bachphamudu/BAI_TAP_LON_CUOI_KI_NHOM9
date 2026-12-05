
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { connectDB } from './config/db.js';
import { notFound, errorHandler } from './middlewares/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import repairRoutes from './routes/repairRoutes.js';

import contractRoutes from './routes/contractRoutes.js';
import authRoutes from './routes/authRoutes.js';
import invoiceRoutes from './routes/invoiceRoutes.js';
import roomRoutes from './routes/roomRoutes.js';

import {
  notFound,
  errorHandler
} from './middlewares/errorMiddleware.js';

// Xác định đường dẫn đến thư mục server
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Đọc file .env trong thư mục server
dotenv.config({
  path: path.resolve(__dirname, '../.env')
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = express();

// Middleware cơ bản
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/repairs', repairRoutes);

// API kiểm tra Server
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server Quản lý nhà trọ đang hoạt động!'
  });
});

// API xác thực người dùng
app.use('/api/auth', authRoutes);

// API quản lý hợp đồng
app.use('/api/contracts', contractRoutes);

// API hóa đơn và thống kê Dashboard
app.use('/api/invoices', invoiceRoutes);

// API lấy danh sách phòng trống
app.use('/api/rooms', roomRoutes);

// Middleware xử lý lỗi
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Khởi động Server sau khi kết nối MongoDB thành công
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Không thể khởi động Server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
