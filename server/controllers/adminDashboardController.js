import User from "../models/User.js";
import ProviderProfile from "../models/ProviderProfile.js";
import Verification from "../models/Verification.js";
import FoodItem from "../models/FoodItem.js";
import Order from "../models/Order.js";
import Subscription from "../models/Subscription.js";

export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalProviders,
      pendingVerifications,
      totalFoodItems,
      pendingFoodItems,
      totalOrders,
      activeSubscriptions,
      recentOrders,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "customer" }),
      ProviderProfile.countDocuments(),
      Verification.countDocuments({ status: "pending" }),
      FoodItem.countDocuments(),
      FoodItem.countDocuments({ moderationStatus: "pending" }),
      Order.countDocuments(),
      Subscription.countDocuments({ status: "active" }),

      Order.find()
        .populate("customer", "name email")
        .populate("provider", "name businessName")
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const revenueResult = await Order.aggregate([
      {
        $match: {
          paymentStatus: "paid",
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: "$pricing.total",
          },
        },
      },
    ]);

    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    res.status(200).json({
      success: true,
      data: {
        statistics: {
          totalUsers,
          totalCustomers,
          totalProviders,
          pendingVerifications,
          totalFoodItems,
          pendingFoodItems,
          totalOrders,
          activeSubscriptions,
          totalRevenue,
        },
        recentOrders,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load admin dashboard",
      error: error.message,
    });
  }
};