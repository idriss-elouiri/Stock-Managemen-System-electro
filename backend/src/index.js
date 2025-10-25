import express from "express";
import cors from "cors";
import { connectDb } from "./config/db.js";
import dotenv from "dotenv";
import productRouter from "./modules/product/product.route.js";
import invoiceRouter from "./modules/invoice/invoice.route.js";
import reportRouter from "./modules/report/report.route.js";
import authRouter from "./modules/auth/auth.route.js";
import usersRouter from "./modules/user/user.route.js";
import cookieParser from "cookie-parser";

const app = express();
dotenv.config();

connectDb();

// Middleware order is important!
app.use(cookieParser());
app.use(express.json());

// Enhanced CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Cookie",
      "Set-Cookie",
      "X-Requested-With",
    ],
    exposedHeaders: ["Set-Cookie"],
  })
);
// Handle preflight requests
app.options("*", cors());

// Your routes
app.use("/api/products", productRouter);
app.use("/api/invoices", invoiceRouter);
app.use("/api/reports", reportRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);

app.get("/*", (req, res) => {
  res.json("hello world");
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  console.error(err);

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
});

const port = process.env.PORT || 3006;
app.listen(port, () => {
  console.log(`Server is running on port ${port}!`);
});
