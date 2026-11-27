import express from "express";
import { register, verifyOTP, resendOTP, login, getCurrentUser, updateCurrentUser } from "../controllers/AuthController.js";
import { protect } from "../middlewares/authMiddleware.js";




const AuthRoutes = express.Router();

AuthRoutes.post("/register", register);
AuthRoutes.post("/verify-otp", verifyOTP);
AuthRoutes.post("/resend-otp", resendOTP);
AuthRoutes.post("/login", login);

AuthRoutes.get("/me", protect, getCurrentUser);
AuthRoutes.patch("/profile", protect, updateCurrentUser);

export { AuthRoutes };
