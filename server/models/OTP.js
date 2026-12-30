import mongoose from "mongoose"

const otpSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        destination: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },
        channel: {
            type: String,
            enum: ["email", "sms"],
            required: true,
        },
        purpose: {
            type: String,
            enum: [
                "email_verification",
                "phone_verification",
                "login",
                "password_reset",
            ],
            required: true,
        },
        otpHash: {
            type: String,
            required: true,
            select: false,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        resendAvailableAt: {
            type: Date,
            required: true,
        },

        attempts: {
            type: Number,
            default: 0,
            min: 0,
        },

        maxAttempts: {
            type: Number,
            default: 5,
        },

        consumedAt: {
            type: Date,
            default: null,
        },

    },
    {
        timestamps: true,
    }
);

// Automatically remove expired OTP documents.
// MongoDB TTL deletion is asynchronous, so the service
// must also check expiresAt before accepting an OTP.
otpSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const OTP = mongoose.model("OTP", otpSchema);

export default OTP;