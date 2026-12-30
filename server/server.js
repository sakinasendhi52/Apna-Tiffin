import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import dns from "node:dns";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRouter.js"
import providerRoutes from "./routes/providerRoutes.js";
import verificationRoutes from "./routes/verificationRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import publicFoodRoutes from "./routes/publicFoodRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import publicSubscriptionPlanRoutes from "./routes/publicSubscriptionPlanRoutes.js";
import subscriptionRoutes from "./routes/subscriptionRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

import connectDB from "./config/db.js";

dotenv.config();

// Fix Node.js DNS resolution
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app=express();

// middleware
app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true,
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/verifications", verificationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/food", publicFoodRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/subscription-plans", publicSubscriptionPlanRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/notifications", notificationRoutes);

// test route
app.get("/", (req,res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to APNA TIFFIN API!",
    });
});

// health check route
app.get("/api/health", (req,res) => {
    res.status(200).json({
        success: true,
        message: "APNA TIFFIN backend is running!",
    });
});

// start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async() => {
    try{
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch(error) {
        console.error("Server startup failed: ", error.message);
        process.exit(1);        
    }
};

startServer();