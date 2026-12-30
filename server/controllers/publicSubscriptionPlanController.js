import mongoose from "mongoose";
import SubscriptionPlan from "../models/SubscriptionPlan.js";

// GET ALL ACTIVE SUBSCRIPTION PLANS
export const getPublicSubscriptionPlans = async (req, res) => {
  try {
    const {
      search,
      planType,
      mealType,
      foodType,
      minPrice,
      maxPrice,
      durationDays,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {
      isActive: true,
    };

    if (planType) filter.planType = planType;
    if (mealType) filter.mealType = mealType;
    if (foodType) filter.foodType = foodType;

    if (durationDays) {
      filter.durationDays = Number(durationDays);
    }

    if (minPrice || maxPrice) {
      filter.price = {};

      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (currentPage - 1) * pageLimit;

    const [plans, totalPlans] = await Promise.all([
      SubscriptionPlan.find(filter)
        .populate({
          path: "providerProfile",
          select:
            "businessName address verificationStatus deliveryAvailable pickupAvailable",
        })
        .populate("foodItems", "name price image foodType mealType")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit)
        .lean(),

      SubscriptionPlan.countDocuments(filter),
    ]);

    // Only show plans from approved providers
    const approvedPlans = plans.filter(
      (plan) =>
        plan.providerProfile?.verificationStatus === "approved"
    );

    return res.status(200).json({
      success: true,
      totalPlans,
      currentPage,
      totalPages: Math.ceil(totalPlans / pageLimit),
      data: approvedPlans,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch subscription plans.",
    });
  }
};

// GET SINGLE SUBSCRIPTION PLAN DETAILS
export const getPublicSubscriptionPlanDetails = async (req, res) => {
  try {
    const { planId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(planId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID.",
      });
    }

    const plan = await SubscriptionPlan.findOne({
      _id: planId,
      isActive: true,
    })
      .populate({
        path: "providerProfile",
        select:
          "businessName address verificationStatus deliveryAvailable pickupAvailable",
      })
      .populate(
        "foodItems",
        "name description price image foodType mealType ingredients"
      )
      .lean();

    if (
      !plan ||
      plan.providerProfile?.verificationStatus !== "approved"
    ) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found or unavailable.",
      });
    }

    return res.status(200).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch subscription plan.",
    });
  }
};