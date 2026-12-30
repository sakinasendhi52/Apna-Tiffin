import "dotenv/config";

import {
  verifyEmailConnection,
  sendOTPEmail,
} from "../services/emailService.js";

const testEmail = async () => {
  try {
    console.log("\nStarting Email Service Test...\n");

    // Check Gmail connection
    await verifyEmailConnection();

    console.log("1. Gmail connection: PASS");

    // Send a test OTP email
    const result = await sendOTPEmail(
      process.env.EMAIL_USER,
      "123456",
      "email_verification"
    );

    console.log("2. Test email sent: PASS");

    console.log("Message ID:", result.messageId);

    console.log("\nEMAIL SERVICE TEST COMPLETED!");
  } catch (error) {
    console.error("\nEMAIL TEST FAILED:", error.message);

    process.exitCode = 1;
  }
};

testEmail();