import express from "express";
import {
  createInvoice,
  getInvoices,
  getInvoiceById,
  getInvoiceByNumber,
  updateInvoiceStatus,
  getInvoiceStats,
  updateInvoice,
  deleteInvoice
} from "./invoice.controller.js";
import { verifyToken } from "../../utils/verifyUser.js"; // 🔥 أضف هذا الاستيراد

const router = express.Router();

// POST /api/invoices → إنشاء فاتورة جديدة
router.post("/", verifyToken, createInvoice); // 🔥 أضف verifyToken

// GET /api/invoices → جلب جميع الفواتير
router.get("/", verifyToken, getInvoices); // 🔥 أضف verifyToken

// GET /api/invoices/stats → إحصائيات الفواتير
router.get("/stats", verifyToken, getInvoiceStats); // 🔥 أضف verifyToken

// GET /api/invoices/:id → جلب فاتورة بواسطة ID
router.get("/:id", verifyToken, getInvoiceById); // 🔥 أضف verifyToken

// تعديل فاتورة
router.put("/:id", verifyToken, updateInvoice); // 🔥 أضف verifyToken

// حذف فاتورة
router.delete("/:id", verifyToken, deleteInvoice); // 🔥 أضف verifyToken

// GET /api/invoices/number/:invoiceNumber → جلب فاتورة بواسطة رقم الفاتورة
router.get("/number/:invoiceNumber", verifyToken, getInvoiceByNumber); // 🔥 أضف verifyToken

// PATCH /api/invoices/:id/status → تحديث حالة الفاتورة
router.patch("/:id/status", verifyToken, updateInvoiceStatus); // 🔥 أضف verifyToken

export default router;