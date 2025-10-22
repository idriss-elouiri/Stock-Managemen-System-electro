import jwt from "jsonwebtoken";
import { errorHandler } from "./error.js";

export const verifyToken = (req, res, next) => {
  const token = req.cookies.access_token;
  
  // Log all cookies for debugging
  console.log("All cookies:", req.cookies);
  console.log("Token from cookie:", token);

  if (!token) {
    console.log("No token found in cookies");
    return next(errorHandler(401, "لا يوجد توكن"));
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      console.error("JWT Verification Error:", err);
      return next(errorHandler(403, "توكن غير صالح"));
    }
    
    console.log("Decoded user:", user);
    req.user = user;
    next();
  });
};