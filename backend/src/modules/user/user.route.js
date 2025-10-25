// routes/user.routes.js
import express from "express";
import * as userController from "./user.controller.js";
import { verifyToken } from "../../utils/verifyUser.js";

const router = express.Router();

// Routes الحالية
router.get("/", verifyToken, userController.getAllUsers);
router.delete("/:userId", verifyToken, userController.deleteUser);
router.put("/:userId", verifyToken, userController.updateUser);
router.get("/:userId", verifyToken, userController.getUser);

// 🔥 Route جديد: جلب الأصناف المتاحة
router.get("/utils/categories", verifyToken, userController.getAvailableCategories);

export default router;