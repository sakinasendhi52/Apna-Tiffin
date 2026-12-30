import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

// Verify Gmail connection
export const verifyEmailConnection = async () => {
  try {
    await transporter.verify();

    console.log("Gmail SMTP connection successful!");

    return true;
  } catch (error) {
    console.error("Gmail SMTP connection failed:", error.message);

    throw error;
  }
};

// Send OTP email
export const sendOTPEmail = async (email, otp, purpose) => {
  const purposeMessages = {
    email_verification: "verify your Apna Tiffin account",
    login: "log in to your Apna Tiffin account",
    password_reset: "reset your Apna Tiffin password",
  };

  const action =
    purposeMessages[purpose] || "verify your account";

  const mailOptions = {
    from: `"Apna Tiffin" <${process.env.EMAIL_USER}>`,

    to: email,

    subject: "Your Apna Tiffin Verification Code",

    text: `Your Apna Tiffin OTP is ${otp}. It is valid for 5 minutes. Do not share this code with anyone.`,

    html: `
      <div style="
        font-family: Arial, sans-serif;
        background-color: #f7f7f7;
        padding: 30px;
      ">

        <div style="
          max-width: 500px;
          margin: auto;
          background: white;
          padding: 30px;
          border-radius: 12px;
        ">

          <h1 style="
            color: #E43D12;
            text-align: center;
          ">
            Apna Tiffin
          </h1>

          <h2 style="color: #333;">
            Hello!
          </h2>

          <p style="color: #555;">
            Use the verification code below to
            ${action}.
          </p>

          <div style="
            background: #fff0eb;
            padding: 18px;
            text-align: center;
            border-radius: 8px;
            margin: 25px 0;
          ">

            <h1 style="
              color: #E43D12;
              letter-spacing: 8px;
              margin: 0;
            ">
              ${otp}
            </h1>

          </div>

          <p style="color: #555;">
            This OTP is valid for <strong>5 minutes</strong>.
          </p>

          <p style="color: #d9534f;">
            Never share this code with anyone.
          </p>

          <hr style="border: 0; border-top: 1px solid #eee;">

          <p style="
            color: #888;
            font-size: 12px;
            text-align: center;
          ">
            If you did not request this code,
            please ignore this email.
          </p>

          <p style="
            text-align: center;
            color: #E43D12;
            font-weight: bold;
          ">
            Apna Tiffin Team
          </p>

        </div>
      </div>
    `,
  };

  const result = await transporter.sendMail(mailOptions);

  console.log("OTP email sent successfully:", result.messageId);

  return result;
};

export default transporter;