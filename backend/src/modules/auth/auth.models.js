// models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      unique: true,
    },
    password: {
      type: String,
    },
    profilePicture: {
      type: String,
      default: "/default-avatar.png",
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    // 🔥 الحقل الجديد: الأصناف المسموحة للمستخدم
    allowedCategories: {
      type: [String], // مصفوفة من الأصناف
      default: [] // إذا كانت فارغة، يمكنه الوصول لجميع الأصناف (للمديرين)
    }
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;