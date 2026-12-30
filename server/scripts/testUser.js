import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

const testUserModel = async () => {
    let createdUserId = null;

    try {
        console.log("\nStarting User Model Test...\n");

        // Step 1: Connect to MongoDB
        await connectDB();

        console.log("1. MongoDB connection successful!");

        // Step 2: Create test user data
        const uniqueId = Date.now();

        const testUser = new User({
            name: "Test Customer",
            email: `testcustomer${uniqueId}@example.com`,
            phone: `+919876${String(uniqueId).slice(-6)}`,
            password: "TestPassword123",
            role: "customer",
        });

        // Step 3: Save user in MongoDB
        const savedUser = await testUser.save();

        createdUserId = savedUser._id;

        console.log("2. User saved successfully!");

        // Step 4: Retrieve user with password
        const retrievedUser = await User.findById(
            savedUser._id
        ).select("+password");

        // Step 5: Check password hashing
        const passwordIsHashed =
            retrievedUser.password !== "TestPassword123";

        console.log(
            "3. Password hashed:",
            passwordIsHashed ? "PASS" : "FAIL"
        );

        // Step 6: Check password comparison
        const passwordMatches =
            await retrievedUser.comparePassword(
                "TestPassword123"
            );

        console.log(
            "4. Password comparison:",
            passwordMatches ? "PASS" : "FAIL"
        );

        // Step 7: Check user role
        console.log(
            "5. User role:",
            retrievedUser.role
        );

        // Step 8: Check verification defaults
        console.log(
            "6. Email verification:",
            retrievedUser.isEmailVerified
        );

        console.log(
            "7. Phone verification:",
            retrievedUser.isPhoneVerified
        );

        // Step 9: Check account status
        console.log(
            "8. Account status:",
            retrievedUser.accountStatus
        );

        // Step 10: Delete temporary test user
        await User.findByIdAndDelete(createdUserId);

        createdUserId = null;

        console.log("\n9. Temporary test user deleted!");

        console.log("\nUSER MODEL TEST COMPLETED SUCCESSFULLY!");

    } catch (error) {
        console.error("\nUSER MODEL TEST FAILED!");
        console.error(error.message);

    } finally {
        // Delete test user if an error occurred after saving
        if (createdUserId) {
            await User.findByIdAndDelete(createdUserId);
        }

        // Close MongoDB connection
        await mongoose.disconnect();

        console.log("\nMongoDB connection closed.");
    }
};

testUserModel();