import express from "express";
import * as userController from "./user.controller.js";
import { verifyToken } from "../../utils/verifyUser.js";

const router = express.Router();

// إضافة هذه الـ routes الجديدة
router.get("/", verifyToken, userController.getAllUsers); // جلب جميع المستخدمين
router.delete("/:userId", verifyToken, userController.deleteUser); // حذف مستخدم

// الـ routes الموجودة سابقاً
router.put("/:userId", verifyToken, userController.updateUser);
router.get("/:userId", verifyToken, userController.getUser);

export default router;
