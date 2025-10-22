import User from "../auth/auth.models.js"; // تأكد من المسار الصحيح
import { errorHandler } from "../../utils/error.js"; // أضف هذا الاستيراد

// دالة لجلب جميع المستخدمين (للمدير فقط)
export const getAllUsers = async (req, res, next) => {
  try {
    // التحقق من صلاحية المدير
    console.log(req.user.isAdmin)
    if (!req.user.isAdmin) {
      return next(errorHandler(403, "غير مصرح لك بالوصول إلى هذه البيانات"));
    }

    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  if (req.user.id !== req.params.userId && !req.user.isAdmin) {
    return next(errorHandler(403, "غير مصرح لك بتحديث هذا المستخدم"));
  }

  try {
    // إذا كان المستخدم يحاول تحديث كلمة المرور
    if (req.body.password) {
      const bcryptjs = await import("bcryptjs");
      req.body.password = bcryptjs.hashSync(req.body.password, 12);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.userId,
      { $set: req.body },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return next(errorHandler(404, "المستخدم غير موجود"));
    }

    res.status(200).json(updatedUser);
  } catch (error) {
    next(error);
  }
};

// الحصول على بيانات مستخدم
export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select("-password");
    if (!user) return next(errorHandler(404, "المستخدم غير موجود"));

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

// حذف مستخدم
export const deleteUser = async (req, res, next) => {
  try {
    // التحقق من صلاحية المدير
    if (!req.user.isAdmin) {
      return next(errorHandler(403, "غير مصرح لك بحذف المستخدمين"));
    }

    const user = await User.findByIdAndDelete(req.params.userId);
    if (!user) {
      return next(errorHandler(404, "المستخدم غير موجود"));
    }

    res.status(200).json({ message: "تم حذف المستخدم بنجاح" });
  } catch (error) {
    next(error);
  }
};
