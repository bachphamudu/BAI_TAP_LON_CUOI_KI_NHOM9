import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema(
    {
        fullName: {type: String, required: [true, "Vui lòng nhập họ và tên"], trim: true},

    }
)

//email: 
    phone: 
    password: 
    role: 
    cccd: 
    dob: { type: Date, default: null },
    avatar