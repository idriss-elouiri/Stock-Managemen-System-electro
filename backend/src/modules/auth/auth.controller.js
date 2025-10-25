// auth.controller.js
import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";
import User from "./auth.models.js";
import { errorHandler } from "../../utils/error.js";

// auth.controller.js
export const register = async (req, res, next) => {
  const { name, email, password, isAdmin, allowedCategories } = req.body; // 🔥 أضف isAdmin و allowedCategories

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(errorHandler(400, "البريد الإلكتروني مسجل مسبقاً"));
    }

    const hashedPassword = bcryptjs.hashSync(password, 12);
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      isAdmin: isAdmin || false, // 🔥 احفظ isAdmin
      allowedCategories: allowedCategories || [], // 🔥 احفظ allowedCategories
    });

    await newUser.save();

    // إنشاء توكن مع البيانات المحدثة
    const token = jwt.sign(
      {
        id: newUser._id,
        isAdmin: newUser.isAdmin,
        allowedCategories: newUser.allowedCategories, // 🔥 أضف allowedCategories للتوكن
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: _, ...userWithoutPassword } = newUser._doc;

    console.log("✅ تم إنشاء مستخدم جديد:", {
      name: newUser.name,
      isAdmin: newUser.isAdmin,
      allowedCategories: newUser.allowedCategories,
    });

    res
      .status(201)
      .cookie("access_token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "None",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json(userWithoutPassword);
  } catch (error) {
    next(error);
  }
};
// auth.controller.js
export const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const validUser = await User.findOne({ email });
    if (!validUser) {
      return next(errorHandler(404, "المستخدم غير موجود"));
    }

    const validPassword = bcryptjs.compareSync(password, validUser.password);
    if (!validPassword) {
      return next(errorHandler(401, "بيانات الدخول غير صحيحة"));
    }

    const token = jwt.sign(
      { id: validUser._id, isAdmin: validUser.isAdmin },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: _, ...userWithoutPassword } = validUser._doc;

    // FIXED: إعدادات cookies محسنة
    res
      .status(200)
      .cookie("access_token", token, {
        httpOnly: true,
        secure: true, // false للتطوير المحلي
        sameSite: "none", // أو "none" إذا كان secure: true
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
        domain: "localhost", // أضف هذا السطر
      })
      .json(userWithoutPassword);
  } catch (error) {
    next(error);
  }
};

// auth.controller.js
export const loginEmployee = async (req, res, next) => {
  const { name, password } = req.body;

  try {
    if (!name || !password) {
      return next(errorHandler(400, "الاسم وكلمة المرور مطلوبان"));
    }

    // البحث عن المستخدم بالاسم (للموظفين فقط - غير مدراء)
    const validUser = await User.findOne({
      name: name.trim(),
    });

    if (!validUser) {
      return next(errorHandler(404, "اسم المستخدم أو كلمة المرور غير صحيحة"));
    }

    // إذا كان المستخدم مديراً، لا نسمح له بتسجيل الدخول كموظف
    if (validUser.isAdmin) {
      return next(errorHandler(403, "لا يمكن تسجيل الدخول كموظف لحساب مدير"));
    }

    const validPassword = bcryptjs.compareSync(password, validUser.password);
    if (!validPassword) {
      return next(errorHandler(401, "اسم المستخدم أو كلمة المرور غير صحيحة"));
    }

    console.log("🔐 بيانات المستخدم عند تسجيل الدخول:", {
      name: validUser.name,
      isAdmin: validUser.isAdmin,
      allowedCategories: validUser.allowedCategories,
      hasCategories:
        validUser.allowedCategories && validUser.allowedCategories.length > 0,
    });

    const token = jwt.sign(
      {
        id: validUser._id,
        isAdmin: validUser.isAdmin,
        allowedCategories: validUser.allowedCategories,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: _, ...userWithoutPassword } = validUser._doc;

    res
      .status(200)
      .cookie("access_token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json(userWithoutPassword);
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  res.clearCookie("access_token").status(200).json("تم تسجيل الخروج بنجاح");
};
export const updateUser = async (req, res, next) => {
  if (req.user.id !== req.params.userId && !req.user.isAdmin) {
    return next(errorHandler(403, "غير مصرح لك بتحديث هذا المستخدم"));
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.userId,
      { $set: req.body },
      { new: true }
    ).select("-password");

    // إرجاع المسار الكامل للصورة
    const userWithFullPath = {
      ...updatedUser._doc,
      profilePicture: updatedUser.profilePicture
        ? updatedUser.profilePicture // لا تُضف BASE_URL هنا
        : null,
    };

    res.status(200).json(userWithFullPath);
  } catch (error) {
    next(error);
  }
};

// الحصول على بيانات مستخدم
export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select("-password");
    if (!user) return next(errorHandler(404, "المستخدم غير موجود"));

    // أضف BASE_URL فقط عند الاستجابة
    const fullProfilePicture = user.profilePicture
      ? `${process.env.BASE_URL || "http://localhost:3005"}${
          user.profilePicture
        }`
      : null;

    res.status(200).json({
      ...user._doc,
      profilePicture: fullProfilePicture,
    });
  } catch (error) {
    next(error);
  }
};
