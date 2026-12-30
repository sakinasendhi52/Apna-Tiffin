import mongoose from "mongoose";
import FoodItem from "../models/FoodItem.js";
import ProviderProfile from "../models/ProviderProfile.js";

// Get pending food items
export const getPendingFoodItems = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const items = await FoodItem.find({
      moderationStatus: "pending",
    })
      .populate({
        path: "provider",
        select: "businessName address user",
        populate: {
          path: "user",
          select: "name email phone",
        },
      })
      .populate("category", "name slug")
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await FoodItem.countDocuments({
      moderationStatus: "pending",
    });

    return res.status(200).json({
      success: true,
      count: items.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
      data: items,
    });
  } catch (error) {
    console.error("Pending food items error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve pending food items.",
    });
  }
};

// Approve food item
export const approveFoodItem = async (req, res) => {
  try {
    const { foodItemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(foodItemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food item ID.",
      });
    }

    const foodItem = await FoodItem.findById(foodItemId);

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    if (foodItem.moderationStatus !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending food items can be approved.",
      });
    }

    const provider = await ProviderProfile.findById(foodItem.provider);

    if (!provider || provider.verificationStatus !== "approved") {
      return res.status(400).json({
        success: false,
        message: "The provider must be approved before approving this food item.",
      });
    }

    foodItem.moderationStatus = "approved";
    foodItem.moderationReason = "";
    foodItem.reviewedBy = req.user._id;
    foodItem.reviewedAt = new Date();

    await foodItem.save();

    return res.status(200).json({
      success: true,
      message: "Food item approved successfully.",
      data: foodItem,
    });
  } catch (error) {
    console.error("Approve food item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to approve food item.",
    });
  }
};

// Reject food item
export const rejectFoodItem = async (req, res) => {
  try {
    const { foodItemId } = req.params;
    const { reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(foodItemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food item ID.",
      });
    }

    if (
      typeof reason !== "string" ||
      reason.trim().length < 5 ||
      reason.trim().length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason must contain between 5 and 500 characters.",
      });
    }

    const foodItem = await FoodItem.findById(foodItemId);

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    if (foodItem.moderationStatus !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending food items can be rejected.",
      });
    }

    foodItem.moderationStatus = "rejected";
    foodItem.moderationReason = reason.trim();
    foodItem.reviewedBy = req.user._id;
    foodItem.reviewedAt = new Date();

    await foodItem.save();

    return res.status(200).json({
      success: true,
      message: "Food item rejected successfully.",
      data: foodItem,
    });
  } catch (error) {
    console.error("Reject food item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reject food item.",
    });
  }
};