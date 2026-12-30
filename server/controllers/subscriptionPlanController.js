import mongoose from "mongoose";
import SubscriptionPlan from "../models/SubscriptionPlan.js";
import ProviderProfile from "../models/ProviderProfile.js";
import FoodItem from "../models/FoodItem.js";

// Check whether the logged-in provider is approved
const getApprovedProvider = async (userId) => {
  const provider = await ProviderProfile.findOne({ user: userId });

  if (!provider) {
    return {
      error: "Provider profile not found.",
      status: 404,
    };
  }

  if (provider.verificationStatus !== "approved") {
    return {
      error: "Your provider account must be approved before managing subscription plans.",
      status: 403,
    };
  }

  return { provider };
};

// Validate that food items belong to this provider
const validateFoodItems = async (foodItems, providerId) => {
  if (!foodItems || foodItems.length === 0) {
    return true;
  }

  if (!Array.isArray(foodItems)) {
    return false;
  }

  const validIds = foodItems.every((id) =>
    mongoose.Types.ObjectId.isValid(id)
  );

  if (!validIds) {
    return false;
  }

  const count = await FoodItem.countDocuments({
    _id: { $in: foodItems },
    provider: providerId,
    moderationStatus: "approved",
    isAvailable: true,
  });

  return count === new Set(foodItems.map(String)).size;
};

// CREATE SUBSCRIPTION PLAN
export const createSubscriptionPlan = async (req, res) => {
  try {
    const result = await getApprovedProvider(req.user._id);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const provider = result.provider;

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

    if (foodItems && !(await validateFoodItems(foodItems, provider._id))) {
      return res.status(400).json({
        success: false,
        message: "One or more food items are invalid, unavailable, or do not belong to you.",
      });
    }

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
      data: plan,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create subscription plan.",
    });
  }
};

// GET ALL PLANS CREATED BY LOGGED-IN PROVIDER
export const getMySubscriptionPlans = async (req, res) => {
  try {
    const result = await getApprovedProvider(req.user._id);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const plans = await SubscriptionPlan.find({
      providerProfile: result.provider._id,
    })
      .populate("foodItems", "name price image foodType mealType")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalPlans: plans.length,
      data: plans,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch subscription plans.",
    });
  }
};

// UPDATE SUBSCRIPTION PLAN
export const updateSubscriptionPlan = async (req, res) => {
  try {
    const result = await getApprovedProvider(req.user._id);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const provider = result.provider;
    const { planId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID.",
      });
    }

    const plan = await SubscriptionPlan.findOne({
      _id: planId,
      providerProfile: provider._id,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found.",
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
      "image",
      "isActive",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (
      updates.foodItems &&
      !(await validateFoodItems(updates.foodItems, provider._id))
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more food items are invalid, unavailable, or do not belong to you.",
      });
    }

    Object.assign(plan, updates);

    await plan.save();

    return res.status(200).json({
      success: true,
      message: "Subscription plan updated successfully.",
      data: plan,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update subscription plan.",
    });
  }
};

// DEACTIVATE SUBSCRIPTION PLAN
export const deactivateSubscriptionPlan = async (req, res) => {
  try {
    const result = await getApprovedProvider(req.user._id);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const { planId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID.",
      });
    }

    const plan = await SubscriptionPlan.findOne({
      _id: planId,
      providerProfile: result.provider._id,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found.",
      });
    }

    plan.isActive = false;
    await plan.save();

    return res.status(200).json({
      success: true,
      message: "Subscription plan deactivated successfully.",
      data: plan,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to deactivate subscription plan.",
    });
  }
};