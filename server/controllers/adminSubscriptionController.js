import mongoose from "mongoose";
import Subscription from "../models/Subscription.js";
import User from "../models/User.js";

export const getAdminSubscriptions = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      paymentStatus = "",
      page = 1,
      limit = 20,
    } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(100, Math.max(1, Number(limit) || 20));

    const filter = {};

    if (
      ["pending", "active", "paused", "cancelled", "completed", "rejected"]
        .includes(status)
    ) {
      filter.status = status;
    }

    if (
      ["pending", "paid", "partially_paid", "failed", "refunded"]
        .includes(paymentStatus)
    ) {
      filter.paymentStatus = paymentStatus;
    }

    if (search.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      const matchingUsers = await User.find({
        $or: [
          { name: regex },
          { email: regex },
          { phone: regex },
        ],
      }).select("_id");

      const matchingProviders = await mongoose
        .model("ProviderProfile")
        .find({ businessName: regex })
        .select("_id");

      filter.$or = [
        { customer: { $in: matchingUsers.map((user) => user._id) } },
        {
          providerProfile: {
            $in: matchingProviders.map((provider) => provider._id),
          },
        },
        { "planSnapshot.name": regex },
      ];
    }

    const [subscriptions, totalSubscriptions] = await Promise.all([
      Subscription.find(filter)
        .populate("customer", "name email phone")
        .populate("providerProfile", "businessName")
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber)
        .lean(),

      Subscription.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        subscriptions,
        totalSubscriptions,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalSubscriptions / limitNumber),
      },
    });
  } catch (error) {
    console.error("Admin subscriptions error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch subscriptions.",
    });
  }
};

export const getAdminSubscriptionDetails = async (req, res) => {
  try {
    const { subscriptionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(subscriptionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const subscription = await Subscription.findById(subscriptionId)
      .populate("customer", "name email phone")
      .populate("providerProfile", "businessName address")
      .populate("subscriptionPlan")
      .lean();

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    console.error("Admin subscription details error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch subscription details.",
    });
  }
};