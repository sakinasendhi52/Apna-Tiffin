import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import OTP from "../models/OTP.js";

const OTP_EXPIRY_MINUTES = 5;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_ATTEMPTS = 5;

// Generate a cryptographically secure six-digit OTP.
const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Create and store an OTP.
export const createOTP = async ({
  userId = null,
  destination,
  channel,
  purpose,
}) => {
  if (!destination || !channel || !purpose) {
    throw new Error("Destination, channel and purpose are required.");
  }

  const normalizedDestination =
    channel === "email"
      ? destination.trim().toLowerCase()
      : destination.trim();

  // Validate channel.
  if (!["email", "sms"].includes(channel)) {
    throw new Error("Invalid OTP channel.");
  }

  // Find the latest active OTP for this destination and purpose.
  const existingOTP = await OTP.findOne({
    destination: normalizedDestination,
    channel,
    purpose,
    consumedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  // Enforce resend cooldown.
  if (
    existingOTP &&
    existingOTP.resendAvailableAt > new Date()
  ) {
    throw new Error("Please wait before requesting another OTP.");
  }

  // Invalidate any older active OTPs for the same purpose.
  await OTP.updateMany(
    {
      destination: normalizedDestination,
      channel,
      purpose,
      consumedAt: null,
    },
    {
      $set: {
        consumedAt: new Date(),
      },
    }
  );

  const otp = generateOTP();

  // Hash the OTP before storing it.
  const otpHash = await bcrypt.hash(otp, 10);

  const now = new Date();

  const expiresAt = new Date(
    now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000
  );

  const resendAvailableAt = new Date(
    now.getTime() + RESEND_COOLDOWN_SECONDS * 1000
  );

  const otpRecord = await OTP.create({
    userId,
    destination: normalizedDestination,
    channel,
    purpose,
    otpHash,
    expiresAt,
    resendAvailableAt,
    attempts: 0,
    maxAttempts: MAX_ATTEMPTS,
  });

  // Return the plain OTP to the caller so the delivery layer
  // can send it through email or SMS.
  // Never log or expose this value in production responses.
  return {
    otpId: otpRecord._id,
    otp,
    expiresAt,
    resendAvailableAt,
  };
};

// Verify an OTP.
export const verifyOTP = async ({
  destination,
  channel,
  purpose,
  otp,
}) => {
  if (!destination || !channel || !purpose || !otp) {
    throw new Error("All OTP verification fields are required.");
  }

  const normalizedDestination =
    channel === "email"
      ? destination.trim().toLowerCase()
      : destination.trim();

  const otpRecord = await OTP.findOne({
    destination: normalizedDestination,
    channel,
    purpose,
    consumedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .select("+otpHash")
    .sort({ createdAt: -1 });

  if (!otpRecord) {
    throw new Error("OTP is invalid or expired.");
  }

  if (otpRecord.attempts >= otpRecord.maxAttempts) {
    throw new Error("Maximum OTP attempts exceeded.");
  }

  const isMatch = await bcrypt.compare(
    String(otp),
    otpRecord.otpHash
  );

  if (!isMatch) {
    otpRecord.attempts += 1;

    if (otpRecord.attempts >= otpRecord.maxAttempts) {
      otpRecord.consumedAt = new Date();
    }

    await otpRecord.save();

    throw new Error("Incorrect OTP.");
  }

  // Mark OTP as used so it cannot be reused.
  otpRecord.consumedAt = new Date();
  await otpRecord.save();

  return {
    success: true,
    message: "OTP verified successfully.",
    userId: otpRecord.userId,
    destination: otpRecord.destination,
    channel: otpRecord.channel,
    purpose: otpRecord.purpose,
  };
};