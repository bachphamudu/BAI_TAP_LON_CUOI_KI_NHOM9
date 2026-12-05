import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import User from './models/user.js';
import Room from './models/room.js';
import Inquiry from './models/inquiry.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();
    await Promise.all([User.deleteMany(), Room.deleteMany(), Inquiry.deleteMany()]);

    await User.create({
      fullName: 'Nguyễn Văn Nổ',
      email: 'chutro@gmail.com',
      phone: '0901234567',
      password: '123456',
      role: 'landlord'
    });

    await User.create({
      fullName: 'Trần Minh Anh',
      email: 'tranminhanh2007@gmail.com',
      phone: '0912345678',
      password: '123456',
      role: 'tenant',
      cccd: '001204012345',
      dob: new Date('2004-05-15')
    });
    await User.create({
      fullName: 'Trần Minh Anh',
      email: 'tranminhanh2007@gmail.com',
      phone: '0912345678',
      password: '123456',
      role: 'tenant',
      cccd: '001204012345',
      dob: new Date('2004-05-15')
    });
    await User.create({
      fullName: 'Trần Minh Anh',
      email: 'tranminhanh2007@gmail.com',
      phone: '0912345678',
      password: '123456',
      role: 'tenant',
      cccd: '001204012345',
      dob: new Date('2004-05-15')
    });

    const rooms = await Room.insertMany([
      {
        roomNumber: 'P101',
        block: 'Dãy A',
        price: 3000000,
        area: 22,
        status: 'Trống',
        currentElec: 1250,
        currentWater: 140,
        description: 'Phòng khép kín, có điều hòa, nóng lạnh, ban công thoáng mát'
      },
      {
        roomNumber: 'P102',
        block: 'Dãy A',
        price: 2800000,
        area: 20,
        status: 'Trống',
        currentElec: 980,
        currentWater: 112,
        description: 'Phòng tầng 1, gần cổng ra vào, đầy đủ nội thất cơ bản'
      },
      {
        roomNumber: 'P201',
        block: 'Dãy B',
        price: 3200000,
        area: 25,
        status: 'Trống',
        currentElec: 500,
        currentWater: 60,
        description: 'Phòng rộng có gác xép, phù hợp ở 2-3 người'
      }
    ]);

    await Inquiry.create({
      room: rooms[0]._id,
      fullName: 'Lê Hoàng Nam',
      phone: '0987654321',
      message: 'Mình muốn qua xem phòng P101 vào 17h chiều nay ạ.'
    });

    console.log('Seed dữ liệu TV1 thành công!');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi seed:', error);
    process.exit(1);
  }
};

seedData();