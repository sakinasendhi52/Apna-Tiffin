import "dotenv/config";
import mongoose from "mongoose";
import assert from "node:assert/strict";

import connectDB from "../config/db.js";
import OTP from "../models/OTP.js";

import {
  createOTP,
  verifyOTP,
} from "../services/otpService.js";

const testOTP = async () => {
  let testRecordId;

  const testDestination =
    `test${Date.now()}@example.com`;

  const testDetails = {
    destination: testDestination,
    channel: "email",
    purpose: "email_verification",
  };

  try {
    console.log("\nStarting OTP Service Test...\n");

    // 1. Connect to MongoDB
    await connectDB();

    console.log("1. MongoDB connection successful!");

    // 2. Generate and save OTP
    const generated = await createOTP(testDetails);

    testRecordId = generated.otpId;

    assert.match(generated.otp, /^\d{6}$/);

    console.log("2. OTP generated successfully!");

    // 3. Check OTP expiration
    assert.ok(generated.expiresAt > new Date());

    console.log("3. OTP expiration: PASS");

    // 4. Check resend cooldown
    assert.ok(generated.resendAvailableAt > new Date());

    console.log("4. Resend cooldown: PASS");

    // 5. Check OTP is stored as a hash
    const savedOTP = await OTP.findById(testRecordId)
      .select("+otpHash");

    assert.ok(savedOTP);
    assert.notEqual(savedOTP.otpHash, generated.otp);

    console.log("5. OTP hashing: PASS");

    // 6. Check resend protection
    await assert.rejects(
      () => createOTP(testDetails),
      /wait before requesting another OTP/i
    );

    console.log("6. Resend cooldown protection: PASS");

    // 7. Test incorrect OTP
    await assert.rejects(
      () =>
        verifyOTP({
          ...testDetails,
          otp: "000000",
        }),
      /Incorrect OTP/
    );

    const updatedOTP = await OTP.findById(testRecordId);

    assert.equal(updatedOTP.attempts, 1);

    console.log("7. Incorrect OTP detection: PASS");

    // 8. Test correct OTP
    const verification = await verifyOTP({
      ...testDetails,
      otp: generated.otp,
    });

    assert.equal(verification.success, true);

    console.log("8. Correct OTP verification: PASS");

    // 9. Check OTP cannot be reused
    await assert.rejects(
      () =>
        verifyOTP({
          ...testDetails,
          otp: generated.otp,
        }),
      /invalid or expired/i
    );

    console.log("9. One-time OTP protection: PASS");

    console.log(
      "\nOTP SERVICE TEST COMPLETED SUCCESSFULLY!"
    );
  } catch (error) {
    console.error("\nOTP TEST FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    // 10. Delete test record
    if (testRecordId) {
      await OTP.deleteOne({ _id: testRecordId });

      console.log("\nTemporary OTP record deleted!");
    }

    await mongoose.disconnect();

    console.log("MongoDB connection closed.");
  }
};

testOTP();