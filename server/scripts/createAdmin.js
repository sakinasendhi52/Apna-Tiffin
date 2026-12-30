import dotenv from "dotenv";
import mongoose from "mongoose";

// Load environment variables before importing database and model files
dotenv.config();

const { default: connectDB } = await import("../config/db.js");
const { default: User } = await import("../models/User.js");

const createAdmin = async () => {
  try {
    // 1. Get admin details from environment variables
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;
    const phone = process.env.ADMIN_PHONE;

    // 2. Validate environment variables
    if (!name || !email || !password) {
      throw new Error(
        "Please configure ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in your server/.env file."
      );
    }

    if (password.length < 8) {
      throw new Error("Admin password must contain at least 8 characters.");
    }

    // 3. Connect to MongoDB
    await connectDB();

    console.log("MongoDB connected successfully.");

    // 4. Check whether this email already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === "admin") {
        console.log("An admin account with this email already exists.");
        return;
      }

      throw new Error(
        "This email already belongs to a non-admin account. Use a different email."
      );
    }

    // 5. Prepare admin account
    const adminData = {
      name,
      email,
      password,
      role: "admin",
      isEmailVerified: true,
      accountStatus: "active",
    };

    // Add phone only if provided
    if (phone) {
      adminData.phone = phone.trim();
    }

    // 6. Create admin
    // User model's pre-save hook will hash the password.
    const admin = await User.create(adminData);

    console.log("\nADMIN ACCOUNT CREATED SUCCESSFULLY!");
    console.log("-----------------------------------");
    console.log("Admin ID:", admin._id);
    console.log("Name:", admin.name);
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);
    console.log("Email verified:", admin.isEmailVerified);
    console.log("-----------------------------------");
    console.log("You can now log in using the admin credentials.");
  } catch (error) {
    console.error("\nADMIN CREATION FAILED:");
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
    console.log("\nMongoDB connection closed.");
  }
};

await createAdmin();