import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema(
    {
        fullName: {type: String, required: [true, "Vui lòng nhập họ và tên"], trim: true},

    }
)

//email: 
    phone: { type: String, required: [true, 'Vui lòng nhập số điện thoại'], trim: true },
    password: { type: String, required: [true, 'Vui lòng nhập mật khẩu'], minlength: 6, select: false },
    role: { type: String, enum: ['landlord', 'tenant'], default: 'tenant' },
    cccd: { type: String, default: '', trim: true },
    dob: { type: Date, default: null },
    avatar