import User from "../auth/auth.models.js"; // تأكد من المسار الصحيح
import { errorHandler } from "../../utils/error.js"; // أضف هذا الاستيراد
import bcryptjs from "bcryptjs"; // تأكد من الاستيراد هنا أيضاً

// دالة لجلب جميع المستخدمين (للمدير فقط)
export const getAllUsers = async (req, res, next) => {
  try {
    // التحقق من صلاحية المدير
    console.log(req.user.isAdmin);
    if (!req.user.isAdmin) {
      return next(errorHandler(403, "غير مصرح لك بالوصول إلى هذه البيانات"));
    }

    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

// auth.controller.js - تحديث دالة updateUser
export const updateUser = async (req, res, next) => {
  if (req.user.id !== req.params.userId && !req.user.isAdmin) {
    return next(errorHandler(403, "غير مصرح لك بتحديث هذا المستخدم"));
  }

  try {
    const updateData = { ...req.body };

    // إذا كان المستخدم العادي يحاول تغيير صلاحياته، منعه
    if (!req.user.isAdmin) {
      delete updateData.isAdmin;
      delete updateData.allowedCategories;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.userId,
      { $set: updateData },
      { new: true }
    ).select("-password");

    console.log("✏️ تم تحديث المستخدم:", {
      name: updatedUser.name,
      isAdmin: updatedUser.isAdmin,
      allowedCategories: updatedUser.allowedCategories,
    });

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

export const getAvailableCategories = async (req, res, next) => {
  try {
    const Product = await import("../product/product.model.js").then(
      (m) => m.default
    );

    // جلب جميع الأصناف الفريدة من المنتجات
    const categories = await Product.distinct("category", {
      category: { $ne: null, $ne: "" },
    });

    res.status(200).json({
      success: true,
      data: categories.sort(),
    });
  } catch (error) {
    next(error);
  }
};
