import Product from "./product.model.js";
import { errorHandler } from "../../utils/error.js";

// 🔥 دالة مساعدة للتحقق من صلاحيات المستخدم على الأصناف
const checkCategoryPermission = (user, category) => {
  if (user.isAdmin) return true; // المدير لديه صلاحية كاملة

  // إذا لم يكن مديراً ولديه أصناف محددة
  if (user.allowedCategories && user.allowedCategories.length > 0) {
    return user.allowedCategories.includes(category);
  }

  return false; // لا يملك صلاحية
};

// إنشاء سلعة جديدة مع التحقق من الصلاحيات
export const createProduct = async (req, res, next) => {
  try {
    const {
      code,
      name,
      purchasePrice,
      price,
      quantity,
      description,
      category,
      minStockLevel,
    } = req.body;

    // 🔥 التحقق من صلاحية المستخدم على الصنف
    if (category && !checkCategoryPermission(req.user, category)) {
      return next(
        errorHandler(403, "ليس لديك صلاحية لإضافة منتجات في هذا الصنف")
      );
    }

    // التحقق من وجود سلعة بنفس الكود
    const existingProduct = await Product.findOne({ code });
    if (existingProduct) {
      return next(errorHandler(400, "كود السلعة موجود مسبقاً"));
    }

    const product = new Product({
      code: code.toUpperCase(),
      name,
      purchasePrice,
      price,
      quantity: quantity || 0,
      description,
      category,
      minStockLevel,
    });

    const savedProduct = await product.save();

    res.status(201).json({
      success: true,
      message: "تم إضافة السلعة بنجاح",
      data: savedProduct,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProductQuantity = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity, operation } = req.body; // operation: 'add' or 'subtract'

    const product = await Product.findById(id);
    if (!product) {
      return next(errorHandler(404, "السلعة غير موجودة"));
    }

    let newQuantity = product.quantity;

    if (operation === "add") {
      newQuantity += quantity;
    } else if (operation === "subtract") {
      if (product.quantity < quantity) {
        return next(errorHandler(400, "الكمية غير كافية"));
      }
      newQuantity -= quantity;
    } else {
      newQuantity = quantity;
    }

    if (newQuantity < 0) {
      return next(errorHandler(400, "الكمية لا يمكن أن تكون سالبة"));
    }

    product.quantity = newQuantity;
    await product.save();

    res.status(200).json({
      success: true,
      message: "تم تحديث الكمية بنجاح",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// جلب جميع السلع مع مراعاة الصلاحيات
export const getProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, search } = req.query;

    let filter = {};

    // 🔥 تطبيق فلتر الصلاحيات
    if (!req.user.isAdmin) {
      // جلب بيانات المستخدم الكاملة للحصول على allowedCategories
      const User = await import("../auth/auth.models.js").then(
        (m) => m.default
      );
      const user = await User.findById(req.user.id);

      if (user.allowedCategories && user.allowedCategories.length > 0) {
        filter.category = { $in: user.allowedCategories };
      }
    }

    if (category) {
      // 🔥 التحقق من الصلاحية إذا تم طلب صنف محدد
      if (!checkCategoryPermission(req.user, category)) {
        return next(errorHandler(403, "ليس لديك صلاحية للوصول إلى هذا الصنف"));
      }
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { code: { $regex: search, $options: "i" } },
        { name: { $regex: search, $options: "i" } },
      ];
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 },
    };

    const products = await Product.find(filter)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit)
      .sort(options.sort);

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        currentPage: options.page,
        totalPages: Math.ceil(total / options.limit),
        totalProducts: total,
        hasNext: options.page < Math.ceil(total / options.limit),
        hasPrev: options.page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// تحديث سلعة مع التحقق من الصلاحيات
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    // جلب المنتج الحالي للتحقق من الصنف
    const currentProduct = await Product.findById(id);
    if (!currentProduct) {
      return next(errorHandler(404, "السلعة غير موجودة"));
    }

    // 🔥 التحقق من الصلاحية على الصنف الحالي
    if (!checkCategoryPermission(req.user, currentProduct.category)) {
      return next(errorHandler(403, "ليس لديك صلاحية لتعديل هذا المنتج"));
    }

    // 🔥 إذا تم تغيير الصنف، التحقق من الصلاحية على الصنف الجديد
    if (
      updateData.category &&
      updateData.category !== currentProduct.category
    ) {
      if (!checkCategoryPermission(req.user, updateData.category)) {
        return next(
          errorHandler(403, "ليس لديك صلاحية لنقل المنتج إلى هذا الصنف")
        );
      }
    }

    // إذا كان هناك تحديث للكود، تحقق من أنه غير مكرر
    if (updateData.code) {
      updateData.code = updateData.code.toUpperCase();
      const existingProduct = await Product.findOne({
        code: updateData.code,
        _id: { $ne: id },
      });

      if (existingProduct) {
        return next(errorHandler(400, "كود السلعة موجود مسبقاً"));
      }
    }

    const product = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "تم تحديث السلعة بنجاح",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// حذف سلعة مع التحقق من الصلاحيات
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return next(errorHandler(404, "السلعة غير موجودة"));
    }

    // 🔥 التحقق من الصلاحية
    if (!checkCategoryPermission(req.user, product.category)) {
      return next(errorHandler(403, "ليس لديك صلاحية لحذف هذا المنتج"));
    }

    await Product.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "تم حذف السلعة بنجاح",
    });
  } catch (error) {
    next(error);
  }
};

// product.controller.js - تحديث دالة getAllProducts
export const getAllProducts = async (req, res, next) => {
  try {
    const { category, search } = req.query;

    let filter = {};

    console.log("👤 بيانات المستخدم من التوكن:", {
      id: req.user.id,
      isAdmin: req.user.isAdmin,
      allowedCategories: req.user.allowedCategories,
    });

    // 🔥 تطبيق فلتر الصلاحيات مباشرة من req.user
    if (!req.user.isAdmin) {
      if (req.user.allowedCategories && req.user.allowedCategories.length > 0) {
        filter.category = { $in: req.user.allowedCategories };
        console.log(
          "🎯 تصفية المنتجات بالأصناف المسموحة:",
          req.user.allowedCategories
        );
      } else {
        console.log("⚠️ المستخدم ليس لديه أصناف محددة - يرى كل المنتجات");
        // إذا لم يكن لديه أصناف محددة، لا نطبق أي فلترة
      }
    } else {
      console.log("👑 المدير يرى جميع المنتجات");
      // المدير يرى كل المنتجات بدون تصفية
    }

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { code: { $regex: search, $options: "i" } },
        { name: { $regex: search, $options: "i" } },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });

    console.log("📦 عدد المنتجات بعد التصفية:", products.length);
    console.log("🔍 الاستعلام المستخدم:", JSON.stringify(filter, null, 2));

    res.status(200).json({
      success: true,
      data: products,
      total: products.length,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return next(errorHandler(404, "السلعة غير موجودة"));
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};
