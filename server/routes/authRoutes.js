import express from "express";

import {
  registerUser,
  verifyEmailOTP,
  loginUser,
  forgotPassword,
  verifyPasswordResetOTP,
  resetPassword,
  requestLoginOTP,
  verifyLoginOTP
} from "../controllers/authController.js";

import {
  registerValidation, loginValidation
} from "../middleware/authValidation.js";

const router = express.Router();

// Customer and provider registration
router.post(
  "/register",
  registerValidation,
  registerUser
);

// Email OTP verification
router.post(
  "/verify-email",
  verifyEmailOTP
);

router.post("/login", loginValidation, loginUser);

router.post("/forgot-password", forgotPassword);

router.post("/verify-reset-otp", verifyPasswordResetOTP);

router.post("/reset-password", resetPassword);

router.post("/request-login-otp",requestLoginOTP);

router.post("/verify-login-otp",verifyLoginOTP);

export default router;