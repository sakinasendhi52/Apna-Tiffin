import { sendOTPEmail } from "../services/emailService.js";
import { validationResult } from "express-validator";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import OTP from "../models/OTP.js";

import { createOTP, verifyOTP } from "../services/otpService.js";

// Register a new customer or provider
export const registerUser = async (req, res) => {
  const createdOTPIds = [];
  let newUser = null;

  try {
    // 1. Check validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: errors.array(),
      });
    }

    // 2. Get registration details
    const { name, email, phone, password, role } = req.body;

    // 3. Normalize input
    const normalizedEmail = email
      ? email.trim().toLowerCase()
      : undefined;

    const normalizedPhone = phone
      ? phone.trim()
      : undefined;

    const normalizedRole = role || "customer";

    // 4. Prevent admin registration through public API
    if (!["customer", "provider"].includes(normalizedRole)) {
      return res.status(403).json({
        success: false,
        message: "Invalid registration role.",
      });
    }

    // 5. Check for an existing account
    const duplicateConditions = [];

    if (normalizedEmail) {
      duplicateConditions.push({
        email: normalizedEmail,
      });
    }

    if (normalizedPhone) {
      duplicateConditions.push({
        phone: normalizedPhone,
      });
    }

    const existingUser = await User.findOne({
      $or: duplicateConditions,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          "An account with this email or phone number already exists.",
      });
    }

    // 6. Create the new user
    newUser = new User({
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      password,
      role: normalizedRole,
      isEmailVerified: false,
      isPhoneVerified: false,
    });

    await newUser.save();

    // 7. Generate email verification OTP
    if (normalizedEmail) {
        const emailOTP = await createOTP({
            userId: newUser._id,
            destination: normalizedEmail,
            channel: "email",
            purpose: "email_verification",
        });

        createdOTPIds.push(emailOTP.otpId);

        // Send OTP to customer's email
        await sendOTPEmail(
            normalizedEmail,
            emailOTP.otp,
            "email_verification"
        );
    }

    // 8. Generate phone verification OTP
    if (normalizedPhone) {
      const phoneOTP = await createOTP({
        userId: newUser._id,
        destination: normalizedPhone,
        channel: "sms",
        purpose: "phone_verification",
      });

      createdOTPIds.push(phoneOTP.otpId);
    }

    // 9. Send successful response
    return res.status(201).json({
      success: true,
      message:
        "Registration successful. Contact verification is required.",
      data: {
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          role: newUser.role,
          isEmailVerified: newUser.isEmailVerified,
          isPhoneVerified: newUser.isPhoneVerified,
          accountStatus: newUser.accountStatus,
        },
        verificationRequired: {
            email: Boolean(normalizedEmail),
            phone: Boolean(normalizedPhone),
        },

        verificationDelivery: {
            email: normalizedEmail ? "sent" : "not_required",
            phone: normalizedPhone ? "pending_sms_integration" : "not_required",
        },
      },
    });
  } catch (error) {
    console.error("Registration Error:", error);

    // Roll back records if OTP generation fails.
    if (createdOTPIds.length > 0) {
      await OTP.deleteMany({
        _id: { $in: createdOTPIds },
      }).catch((cleanupError) => {
        console.error("OTP cleanup error:", cleanupError);
      });
    }

    if (newUser) {
      await User.deleteOne({
        _id: newUser._id,
      }).catch((cleanupError) => {
        console.error("User cleanup error:", cleanupError);
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};

// Verify email OTP
export const verifyEmailOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Validate required fields
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    // Verify OTP
    const verification = await verifyOTP({
      destination: email.trim().toLowerCase(),
      channel: "email",
      purpose: "email_verification",
      otp,
    });

    // Find the associated user
    const user = await User.findById(verification.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    // Confirm the OTP belongs to this user's email
    if (
      !user.email ||
      user.email !== verification.destination
    ) {
      return res.status(400).json({
        success: false,
        message: "Email verification failed.",
      });
    }

    // Update verification status
    user.isEmailVerified = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully!",
      data: {
        email: user.email,
        isEmailVerified: user.isEmailVerified,
      },
    });
  } catch (error) {
    console.error("Email Verification Error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Email verification failed.",
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Email/mobile number and password are required.",
      });
    }

    const normalizedIdentifier = identifier.trim().toLowerCase();

    const isEmail = normalizedIdentifier.includes("@");

    const user = await User.findOne(
      isEmail
        ? { email: normalizedIdentifier }
        : { phone: identifier.trim() }
    ).select("+password");

    if (!user) {
      console.log("Login failed: User not found");

      return res.status(401).json({
        success: false,
        message: "Invalid email/mobile number or password.",
      });
    }

    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      console.log("Login failed: Incorrect password");

      return res.status(401).json({
        success: false,
        message: "Invalid email/mobile number or password.",
      });
    }

    if (user.accountStatus !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is suspended. Please contact support.",
      });
    }

    if (isEmail && !user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in.",
      });
    }

    if (!isEmail && !user.isPhoneVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your mobile number before logging in.",
      });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
        },
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during login.",
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    // Return a generic response to avoid revealing registered emails.
    const genericResponse = {
      success: true,
      message: "If an account exists with this email, a password reset OTP has been sent.",
    };

    if (!user) {
      return res.status(200).json(genericResponse);
    }

    if (!user.isEmailVerified) {
      return res.status(200).json(genericResponse);
    }

    // Generate password reset OTP.
    const resetOTP = await createOTP({
      userId: user._id,
      destination: normalizedEmail,
      channel: "email",
      purpose: "password_reset",
    });

    try {
      await sendOTPEmail(
        normalizedEmail,
        resetOTP.otp,
        "password_reset"
      );
    } catch (emailError) {
      await OTP.deleteOne({ _id: resetOTP.otpId });

      throw emailError;
    }

    return res.status(200).json(genericResponse);

  } catch (error) {
    console.error("Forgot Password Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process your password reset request.",
    });
  }
};

export const verifyPasswordResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const verification = await verifyOTP({
      destination: normalizedEmail,
      channel: "email",
      purpose: "password_reset",
      otp,
    });

    const user = await User.findById(verification.userId);

    if (!user || user.email !== normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: "Unable to verify password reset request.",
      });
    }

    // Generate a temporary password reset token.
    const resetToken = jwt.sign(
      {
        userId: user._id,
        purpose: "password_reset",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Password reset OTP verified successfully.",
      data: {
        resetToken,
        expiresIn: "10 minutes",
      },
    });

  } catch (error) {
    console.error("Password Reset OTP Error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Invalid or expired OTP.",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;

    if (!resetToken || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    // Verify the temporary reset token.
    const decoded = jwt.verify(
      resetToken,
      process.env.JWT_SECRET
    );

    // Ensure this token is specifically for password resetting.
    if (decoded.purpose !== "password_reset") {
      return res.status(401).json({
        success: false,
        message: "Invalid password reset token.",
      });
    }

    const user = await User.findById(decoded.userId).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    // Update password.
    user.password = newPassword;

    // Mongoose pre-save middleware will hash the new password.
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please log in using your new password.",
    });

  } catch (error) {
    console.error("Reset Password Error:", error.message);

    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired password reset token.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};

export const requestLoginOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const genericResponse = {
      success: true,
      message:
        "If an eligible account exists with this email, a login OTP has been sent.",
    };

    const user = await User.findOne({
      email: normalizedEmail,
    });

    // Do not reveal whether an account exists.
    if (!user || !user.isEmailVerified) {
      return res.status(200).json(genericResponse);
    }

    if (user.accountStatus !== "active") {
      return res.status(200).json(genericResponse);
    }

    const loginOTP = await createOTP({
      userId: user._id,
      destination: normalizedEmail,
      channel: "email",
      purpose: "login",
    });

    try {
      await sendOTPEmail(
        normalizedEmail,
        loginOTP.otp,
        "login"
      );
    } catch (emailError) {
      await OTP.deleteOne({
        _id: loginOTP.otpId,
      });

      throw emailError;
    }

    return res.status(200).json(genericResponse);

  } catch (error) {
    console.error("Request Login OTP Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process your login request.",
    });
  }
};

export const verifyLoginOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const verification = await verifyOTP({
      destination: normalizedEmail,
      channel: "email",
      purpose: "login",
      otp,
    });

    const user = await User.findById(verification.userId);

    if (!user || user.email !== normalizedEmail) {
      return res.status(401).json({
        success: false,
        message: "Unable to authenticate this account.",
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email first.",
      });
    }

    if (user.accountStatus !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active.",
      });
    }

    // Generate login JWT.
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1h",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
        },
      },
    });

  } catch (error) {
    console.error("Verify Login OTP Error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Invalid or expired OTP.",
    });
  }
};