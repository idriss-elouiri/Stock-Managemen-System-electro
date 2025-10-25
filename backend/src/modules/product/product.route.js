import express from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  updateProductQuantity,
  getAllProducts,
} from "./product.controller.js";
import { verifyToken } from "../../utils/verifyUser.js"; // 🔥 أضف هذا الاستيراد

const router = express.Router();

// POST /api/products - إنشاء سلعة جديدة
router.post("/", verifyToken, createProduct); // 🔥 أضف verifyToken

// GET /api/products - جلب جميع السلع
router.get("/", verifyToken, getProducts); // 🔥 أضف verifyToken

router.get("/all", verifyToken, getAllProducts); // 🔥 أضف verifyToken

// GET /api/products/:id - جلب سلعة بواسطة ID
router.get("/:id", verifyToken, getProductById); // 🔥 أضف verifyToken

// PUT /api/products/:id - تحديث سلعة
router.put("/:id", verifyToken, updateProduct); // 🔥 أضف verifyToken

// DELETE /api/products/:id - حذف سلعة
router.delete("/:id", verifyToken, deleteProduct); // 🔥 أضف verifyToken

// PATCH /api/products/:id/quantity - تحديث كمية السلعة
router.patch("/:id/quantity", verifyToken, updateProductQuantity); // 🔥 أضف verifyToken

export default router;