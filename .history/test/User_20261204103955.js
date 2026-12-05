import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema(
    {
        fullName: {type: String, required: [true, "Vui lòng nhập họ và tên"], trim: true},
        email: {type: String, requerid: [true, "Vui lòng nhập email"], trim: true},
        phone: {type: String, requerid;}

    }
)

//*email: 
    phone: 
    password: 
    role: 
    cccd: 
    dob:
    avatar: