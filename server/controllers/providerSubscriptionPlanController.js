import mongoose from "mongoose";
import SubscriptionPlan from "../models/SubscriptionPlan.js";
import ProviderProfile from "../models/ProviderProfile.js";

// Get logged-in provider's profile
const getProvider = async (req) => {
  const userId = req.user?.id || req.user?._id;

  if (!userId) {
    return null;
  }

  return await ProviderProfile.findOne({ user: userId });
};

// GET: Get all subscription plans of logged-in provider
export const getProviderSubscriptionPlans = async (req, res) => {
  try {
    const provider = await getProvider(req);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const plans = await SubscriptionPlan.find({
      providerProfile: provider._id,
    })
      .populate("foodItems")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    console.error("Get provider subscription plans error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscription plans.",
      error: error.message,
    });
  }
};

// POST: Create subscription plan
export const createProviderSubscriptionPlan = async (req, res) => {
  try {
    const provider = await getProvider(req);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const {
      name,
      description,
      planType,
      mealType,
      foodType,
      mealsPerWeek,
      durationDays,
      price,
      foodItems,
      availableDays,
      deliveryAvailable,
      pickupAvailable,
      maxSubscribers,
      image,
    } = req.body;

    const plan = await SubscriptionPlan.create({
      providerProfile: provider._id,
      name,
      description,
      planType,
      mealType,
      foodType,
      mealsPerWeek,
      durationDays,
      price,
      foodItems,
      availableDays,
      deliveryAvailable,
      pickupAvailable,
      maxSubscribers,
      image,
    });

    return res.status(201).json({
      success: true,
      message: "Subscription plan created successfully.",
      plan,
    });
  } catch (error) {
    console.error("Create subscription plan error:", error);

    return res.status(400).json({
      success: false,
      message: "Failed to create subscription plan.",
      error: error.message,
    });
  }
};

// PUT: Update subscription plan
export const updateProviderSubscriptionPlan = async (req, res) => {
  try {
    const provider = await getProvider(req);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "planType",
      "mealType",
      "foodType",
      "mealsPerWeek",
      "durationDays",
      "price",
      "foodItems",
      "availableDays",
      "deliveryAvailable",
      "pickupAvailable",
      "maxSubscribers",
      "isActive",
      "image",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const plan = await SubscriptionPlan.findOneAndUpdate(
      {
        _id: req.params.planId,
        providerProfile: provider._id,
      },
      updates,
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).populate("foodItems");

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subscription plan updated successfully.",
      plan,
    });
  } catch (error) {
    console.error("Update subscription plan error:", error);

    return res.status(400).json({
      success: false,
      message: "Failed to update subscription plan.",
      error: error.message,
    });
  }
};

// DELETE: Delete subscription plan
export const deleteProviderSubscriptionPlan = async (req, res) => {
  try {
    const provider = await getProvider(req);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const plan = await SubscriptionPlan.findOneAndDelete({
      _id: req.params.planId,
      providerProfile: provider._id,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subscription plan deleted successfully.",
    });
  } catch (error) {
    console.error("Delete subscription plan error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete subscription plan.",
      error: error.message,
    });
  }
};

// GET: Public subscription plans of a specific provider
export const getPublicProviderSubscriptionPlans = async (req, res) => {
  try {
    const { providerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider ID.",
      });
    }

    const provider = await ProviderProfile.findOne({
      user: providerId,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const plans = await SubscriptionPlan.find({
      providerProfile: provider._id,
      isActive: true,
    })
      .populate("foodItems")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    console.error("Public provider subscription plans error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch provider subscription plans.",
    });
  }
};