import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

const GMAIL_REGEX = /^[\w.-]+@gmail\.com$/i;
const PHONE_REGEX = /^0\d{9}$/;

export const register = async (req, res, next) => {
  try {
    const { fullName, email, phone, password, role } = req.body;

    if (!fullName || !email || !phone || !password) {
      res.status(400);
      throw new Error('Vui lòng điền đầy đủ thông tin');
    }
    if (!GMAIL_REGEX.test(email)) {
      res.status(400);
      throw new Error('Email phải có định dạng hợp lệ và kết thúc bằng @gmail.com');
    }
    if (!PHONE_REGEX.test(phone)) {
      res.status(400);
      throw new Error('Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0');
    }
    if (password.length < 6) {
      res.status(400);
      throw new Error('Mật khẩu phải có ít nhất 6 ký tự');
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      res.status(400);
      throw new Error('Địa chỉ Gmail này đã được đăng ký');
    }

    const user = await User.create({
      fullName,
      email,
      phone,
      password,
      role: role === 'landlord' ? 'landlord' : 'tenant'
    });

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        cccd: user.cccd,
        dob: user.dob,
        avatar: user.avatar,
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Gmail hoặc mật khẩu không chính xác');
    }

    res.json({
      success: true,
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        cccd: user.cccd,
        dob: user.dob,
        avatar: user.avatar,
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({ success: true, data: req.user });
};

// Danh sách người thuê (chủ trọ dùng khi tạo hợp đồng)
export const getTenants = async (req, res, next) => {
  try {
    const tenants = await User.find({ role: 'tenant' })
      .select('fullName email phone')
      .sort({ fullName: 1 });
    res.json({ success: true, count: tenants.length, data: tenants });
  } catch (error) {
    next(error);
  }
};

const CCCD_REGEX = /^\d{12}$/;
const AVATAR_REGEX = /^data:image\/(png|jpe?g|webp);base64,/;
const MAX_AVATAR_LENGTH = 300000; // ~220KB dữ liệu base64

// Người dùng tự cập nhật hồ sơ: chỉ cho sửa CCCD, ngày sinh, ảnh đại diện
// (họ tên, email, số điện thoại, vai trò, mật khẩu KHÔNG đổi được qua API này)
export const updateProfile = async (req, res, next) => {
  try {
    const { cccd, dob, avatar } = req.body;
    const user = await User.findById(req.user._id);

    if (cccd !== undefined) {
      const value = String(cccd).trim();
      if (value && !CCCD_REGEX.test(value)) {
        res.status(400);
        throw new Error('Số CCCD phải gồm đúng 12 chữ số');
      }
      user.cccd = value;
    }

    if (dob !== undefined) {
      if (dob === null || dob === '') {
        user.dob = null;
      } else {
        const date = new Date(dob);
        if (Number.isNaN(date.getTime())) {
          res.status(400);
          throw new Error('Ngày sinh không hợp lệ');
        }
        if (date > new Date() || date.getUTCFullYear() < 1900) {
          res.status(400);
          throw new Error('Ngày sinh phải nằm trong khoảng từ năm 1900 đến hôm nay');
        }
        user.dob = date;
      }
    }

    if (avatar !== undefined) {
      if (avatar && !AVATAR_REGEX.test(avatar)) {
        res.status(400);
        throw new Error('Ảnh đại diện phải là file ảnh (png, jpg, webp)');
      }
      if (avatar.length > MAX_AVATAR_LENGTH) {
        res.status(400);
        throw new Error('Ảnh đại diện quá lớn, vui lòng chọn ảnh khác');
      }
      user.avatar = avatar;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Cập nhật thông tin thành công',
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        cccd: user.cccd,
        dob: user.dob,
        avatar: user.avatar
      }
    });
  } catch (error) {
    next(error);
  }
};