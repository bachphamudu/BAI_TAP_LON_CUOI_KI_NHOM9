import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema(
    {
        fullName: {type: String, required: [true, "Vui lòng nhập họ và tên"], trim: true},
        email: {type: String, required: [true, "Vui lòng nhập email"], unique: true, lowercase: true, trim: true},
        phone: {type: String, required: [true, "Vui lòng nhập số điện thoại"], trim: true},
        password: {type: String, required: [true, "Vui lòng nhập mật khẩu"], trim: true, select:false},
        role: {type: String, enum: ["landlord", "tenant"], default: "tenant"},
        cccd: {type: String, default: "", trim: true},
        dob: {type: Date, default: null},
        avatar: {}
    },
    {timestamp: true}
);
userSchema.pre("save", async function (){
    if (!this.ifModifined(password)) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});
userSchema.methods.matchPassword = async function (enterPasword){
    return await bcrypt.compare(enterPasword, this.password);
};
export default mongoose.model("User", userSchema);