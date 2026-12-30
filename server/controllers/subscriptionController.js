import mongoose from "mongoose";
import Subscription from "../models/Subscription.js";
import SubscriptionPlan from "../models/SubscriptionPlan.js";
import ProviderProfile from "../models/ProviderProfile.js";
import { createNotification, notifyAdmins } from "../utils/notificationService.js";

const getUserId = (req) => req.user?._id || req.user?.id;

const notifyProvider = async (
  subscription,
  { title, message, link = "/provider/subscriptions" }
) => {
  try {
    const provider = await ProviderProfile.findById(
      subscription.providerProfile
    ).select("user");

    if (!provider?.user) return null;

    return await createNotification({
      recipient: provider.user,
      recipientRole: "provider",
      title,
      message,
      type: "subscription",
      link,
    });
  } catch (error) {
    console.error("Provider subscription notification failed:", error.message);
    return null;
  }
};

// Create delivery records for selected weekdays.
const buildDeliverySchedule = (subscription) => {
  const weekdayNames = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];

  const records = [];
  const current = new Date(subscription.startDate);
  current.setUTCHours(0, 0, 0, 0);

  const end = new Date(subscription.endDate);
  end.setUTCHours(0, 0, 0, 0);

  while (current <= end) {
    const weekday = weekdayNames[current.getUTCDay()];

    if (subscription.selectedDays.includes(weekday)) {
      records.push({
        deliveryDate: new Date(current),
        mealType: subscription.planSnapshot.mealType,
        status: "pending",
        statusHistory: [
          {
            status: "pending",
            note: "Scheduled",
            updatedAt: new Date(),
          },
        ],
      });
    }

    current.setUTCDate(current.getUTCDate() + 1);
  }

  return records;
};

// CREATE CUSTOMER SUBSCRIPTION
export const createSubscription = async (req, res) => {
  try {
    const customerId = getUserId(req);

    const {
      subscriptionPlanId,
      startDate,
      fulfillmentMethod,
      deliveryAddress,
      selectedDays,
      specialInstructions,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(subscriptionPlanId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan ID.",
      });
    }

    if (!startDate || !fulfillmentMethod) {
      return res.status(400).json({
        success: false,
        message: "Start date and fulfillment method are required.",
      });
    }

    const plan = await SubscriptionPlan.findById(subscriptionPlanId);

    if (!plan || !plan.isActive) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan is unavailable.",
      });
    }

    const provider = await ProviderProfile.findById(
      plan.providerProfile
    );

    if (!provider || provider.verificationStatus !== "approved") {
      return res.status(400).json({
        success: false,
        message: "This provider is not approved.",
      });
    }

    if (
      fulfillmentMethod === "delivery" &&
      !plan.deliveryAvailable
    ) {
      return res.status(400).json({
        success: false,
        message: "Delivery is not available for this plan.",
      });
    }

    if (
      fulfillmentMethod === "pickup" &&
      !plan.pickupAvailable
    ) {
      return res.status(400).json({
        success: false,
        message: "Pickup is not available for this plan.",
      });
    }

    if (!["delivery", "pickup"].includes(fulfillmentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid fulfillment method.",
      });
    }

    const start = new Date(startDate);

    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid start date.",
      });
    }

    start.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot be in the past.",
      });
    }

    const days = selectedDays || plan.availableDays || [];

    if (!Array.isArray(days) || days.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select available subscription days.",
      });
    }

    const validDays = [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ];

    const normalizedDays = days.map((day) =>
      String(day).toLowerCase()
    );

    const invalidDays = normalizedDays.some(
      (day) =>
        !validDays.includes(day) ||
        !plan.availableDays.includes(day)
    );

    if (invalidDays) {
      return res.status(400).json({
        success: false,
        message: "Selected days are not available in this plan.",
      });
    }

    let savedAddress = undefined;

    if (fulfillmentMethod === "delivery") {
      if (!deliveryAddress) {
        return res.status(400).json({
          success: false,
          message: "Delivery address is required.",
        });
      }

      const requiredFields = [
        "fullName",
        "phone",
        "addressLine",
        "city",
        "state",
        "pincode",
      ];

      const missingField = requiredFields.some(
        (field) => !deliveryAddress[field]
      );

      if (missingField) {
        return res.status(400).json({
          success: false,
          message: "Please provide complete delivery address details.",
        });
      }

      savedAddress = {
        fullName: deliveryAddress.fullName,
        phone: deliveryAddress.phone,
        addressLine: deliveryAddress.addressLine,
        landmark: deliveryAddress.landmark || "",
        city: deliveryAddress.city,
        state: deliveryAddress.state,
        pincode: deliveryAddress.pincode,
      };
    }

    if (plan.maxSubscribers > 0) {
      const currentSubscribers = await Subscription.countDocuments({
        subscriptionPlan: plan._id,
        status: { $in: ["pending", "active"] },
      });

      if (currentSubscribers >= plan.maxSubscribers) {
        return res.status(400).json({
          success: false,
          message: "This subscription plan has reached its subscriber limit.",
        });
      }
    }

    const end = new Date(start);
    end.setDate(end.getDate() + plan.durationDays - 1);

    const subscription = await Subscription.create({
      customer: customerId,
      providerProfile: plan.providerProfile,
      subscriptionPlan: plan._id,

      planSnapshot: {
        name: plan.name,
        planType: plan.planType,
        mealType: plan.mealType,
        foodType: plan.foodType,
        price: plan.price,
        durationDays: plan.durationDays,
        mealsPerWeek: plan.mealsPerWeek,
      },

      startDate: start,
      endDate: end,
      fulfillmentMethod,
      deliveryAddress: savedAddress,
      selectedDays: normalizedDays,
      totalPrice: plan.price,
      specialInstructions: specialInstructions || "",
      status: "pending",
      paymentStatus: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Subscription request created successfully.",
      subscription,
    });
  } catch (error) {
    console.error("Create Subscription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create subscription.",
    });
  }
};

// GET CUSTOMER'S SUBSCRIPTIONS
export const getMySubscriptions = async (req, res) => {
  try {
    const customerId = getUserId(req);

    const subscriptions = await Subscription.find({
      customer: customerId,
    })
      .populate("subscriptionPlan", "name image")
      .populate({
        path: "providerProfile",
        select: "businessName",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: subscriptions.length,
      subscriptions,
    });
  } catch (error) {
    console.error("Get My Subscriptions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscriptions.",
    });
  }
};

// GET SINGLE SUBSCRIPTION
export const getSubscriptionDetails = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!mongoose.Types.ObjectId.isValid(req.params.subscriptionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const subscription = await Subscription.findById(
      req.params.subscriptionId
    )
      .populate("subscriptionPlan")
      .populate("customer", "name email phone")
      .populate("providerProfile", "businessName");

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    const provider = await ProviderProfile.findOne({
      user: userId,
    });

    const isCustomer =
      subscription.customer?._id.toString() === userId.toString();

    const isProvider =
      provider &&
      subscription.providerProfile?._id.toString() ===
        provider._id.toString();

    if (!isCustomer && !isProvider) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this subscription.",
      });
    }

    return res.status(200).json({
      success: true,
      subscription,
    });
  } catch (error) {
    console.error("Get Subscription Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch subscription details.",
    });
  }
};

// GET PROVIDER'S SUBSCRIPTIONS
export const getProviderSubscriptions = async (req, res) => {
  try {
    const userId = getUserId(req);

    const provider = await ProviderProfile.findOne({
      user: userId,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const subscriptions = await Subscription.find({
      providerProfile: provider._id,
    })
      .populate("customer", "name email phone")
      .populate("subscriptionPlan", "name image")
      .sort({ createdAt: -1 });

    // Repair missing delivery schedules for active subscriptions
    for (const subscription of subscriptions) {
      if (
        subscription.status === "active" &&
        (!subscription.deliveryRecords ||
          subscription.deliveryRecords.length === 0)
      ) {
        subscription.deliveryRecords =
          buildDeliverySchedule(subscription);

        await subscription.save();

        await createNotification({
          recipient: provider.user,
          recipientRole: "provider",
          title: "New Subscription Request",
          message: `You received a new subscription request for ${plan.name}.`,
          type: "subscription",
          link: "/provider/subscriptions",
        });

        await notifyAdmins({
          title: "New Subscription Request",
          message: `A customer submitted a subscription request for ${plan.name}.`,
          type: "subscription",
          link: "/admin/subscriptions",
        });
      }
    }

    return res.status(200).json({
      success: true,
      count: subscriptions.length,
      subscriptions,
    });
  } catch (error) {
    console.error("Get Provider Subscriptions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch provider subscriptions.",
      error: error.message,
    });
  }
};

// PROVIDER ACCEPTS OR REJECTS SUBSCRIPTION
export const updateSubscriptionStatus = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { status } = req.body;

    if (!["active", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or rejected.",
      });
    }

    const provider = await ProviderProfile.findOne({
      user: userId,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const subscription = await Subscription.findOne({
      _id: req.params.subscriptionId,
      providerProfile: provider._id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    if (subscription.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending subscriptions can be accepted or rejected.",
      });
    }

    subscription.status = status;

    if (status === "active" && subscription.deliveryRecords.length === 0) {
      subscription.deliveryRecords = buildDeliverySchedule(subscription);
    }

    await subscription.save();

    await createNotification({
      recipient: subscription.customer,
      recipientRole: "customer",
      title: status === "active" ? "Subscription Accepted" : "Subscription Rejected",
      message: `Your subscription for ${subscription.planSnapshot.name} has been ${status === "active" ? "accepted" : "rejected"}.`,
      type: "subscription",
      link: "/my-subscriptions",
    });

    return res.status(200).json({
      success: true,
      message: `Subscription ${status} successfully.`,
      subscription,
    });
  } catch (error) {
    console.error("Update Subscription Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update subscription status.",
    });
  }
};

// CUSTOMER CANCELS SUBSCRIPTION
export const cancelSubscription = async (req, res) => {
  try {
    const customerId = getUserId(req);

    const subscription = await Subscription.findOne({
      _id: req.params.subscriptionId,
      customer: customerId,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    if (!["pending", "active", "paused"].includes(subscription.status)) {
      return res.status(400).json({
        success: false,
        message: "This subscription cannot be cancelled.",
      });
    }

    const reason =
      typeof req.body?.reason === "string"
        ? req.body.reason.trim()
        : "";

    subscription.status = "cancelled";
    subscription.cancelledAt = new Date();
    subscription.cancellationReason = reason;

    await subscription.save();

    await notifyProvider(subscription, {
      title: "Subscription Cancelled",
      message: `A customer cancelled the subscription for ${subscription.planSnapshot.name}.`,
    });

    return res.status(200).json({
      success: true,
      message: "Subscription cancelled successfully.",
      subscription,
    });
  } catch (error) {
    console.error("Cancel Subscription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel subscription.",
    });
  }
};

// CUSTOMER PAUSES SUBSCRIPTION
export const pauseSubscription = async (req, res) => {
  try {
    const customerId = getUserId(req);

    const subscription = await Subscription.findOne({
      _id: req.params.subscriptionId,
      customer: customerId,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    if (subscription.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Only active subscriptions can be paused.",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (new Date(subscription.endDate) < today) {
      return res.status(400).json({
        success: false,
        message: "This subscription has already ended.",
      });
    }

    const reason =
      typeof req.body?.reason === "string"
        ? req.body.reason.trim()
        : "";

    subscription.status = "paused";
    subscription.pauseStartDate = today;

    subscription.pauseHistory.push({
      startDate: today,
      reason,
    });

    await subscription.save();

    await notifyProvider(subscription, {
      title: "Subscription Paused",
      message: `A customer paused the subscription for ${subscription.planSnapshot.name}.`,
    });

    return res.status(200).json({
      success: true,
      message: "Subscription paused successfully.",
      subscription,
    });
  } catch (error) {
    console.error("Pause Subscription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to pause subscription.",
    });
  }
};

// CUSTOMER RESUMES SUBSCRIPTION
export const resumeSubscription = async (req, res) => {
  try {
    const customerId = getUserId(req);

    const subscription = await Subscription.findOne({
      _id: req.params.subscriptionId,
      customer: customerId,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    if (subscription.status !== "paused") {
      return res.status(400).json({
        success: false,
        message: "Only paused subscriptions can be resumed.",
      });
    }

    if (!subscription.pauseStartDate) {
      return res.status(400).json({
        success: false,
        message: "Pause information is missing.",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const pauseStart = new Date(subscription.pauseStartDate);
    pauseStart.setHours(0, 0, 0, 0);

    const pausedDays = Math.max(
      0,
      Math.floor(
        (today - pauseStart) / (1000 * 60 * 60 * 24)
      )
    );

    // Extend subscription end date
    const newEndDate = new Date(subscription.endDate);
    newEndDate.setDate(newEndDate.getDate() + pausedDays);

    subscription.endDate = newEndDate;

    // Activate subscription
    subscription.status = "active";
    subscription.pauseEndDate = today;

    // Update pause history
    const latestPause =
      subscription.pauseHistory[
        subscription.pauseHistory.length - 1
      ];

    if (latestPause && !latestPause.resumedAt) {
      latestPause.endDate = today;
      latestPause.resumedAt = today;
    }

    subscription.pauseStartDate = null;

    // Generate delivery schedule if records are missing
    if (
      !subscription.deliveryRecords ||
      subscription.deliveryRecords.length === 0
    ) {
      subscription.deliveryRecords =
        buildDeliverySchedule(subscription);
    }

    await subscription.save();

    await notifyProvider(subscription, {
      title: "Subscription Resumed",
      message: `A customer resumed the subscription for ${subscription.planSnapshot.name}.`,
    });

    return res.status(200).json({
      success: true,
      message: "Subscription resumed successfully.",
      pausedDays,
      subscription,
    });
  } catch (error) {
    console.error("Resume Subscription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to resume subscription.",
      error: error.message,
    });
  }
};

// CUSTOMER SKIPS A MEAL
export const skipSubscriptionMeal = async (req, res) => {
  try {
    const customerId = getUserId(req);
    const { date, mealType, reason } = req.body || {};

    const subscription = await Subscription.findOne({
      _id: req.params.subscriptionId,
      customer: customerId,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    if (subscription.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Meals can only be skipped on active subscriptions.",
      });
    }

    if (!date || !mealType) {
      return res.status(400).json({
        success: false,
        message: "Date and meal type are required.",
      });
    }

    const validMealTypes = [
      "breakfast",
      "lunch",
      "dinner",
      "snacks",
      "all_meals",
    ];

    if (!validMealTypes.includes(mealType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid meal type.",
      });
    }

    if (
      subscription.planSnapshot.mealType !== "all_meals" &&
      mealType !== subscription.planSnapshot.mealType
    ) {
      return res.status(400).json({
        success: false,
        message: "This meal type is not included in your subscription.",
      });
    }

    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date in YYYY-MM-DD format.",
      });
    }

    const skipDate = new Date(`${date}T00:00:00.000Z`);

    if (
      Number.isNaN(skipDate.getTime()) ||
      skipDate.toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid skip date.",
      });
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const startDate = new Date(subscription.startDate);
    startDate.setUTCHours(0, 0, 0, 0);

    const endDate = new Date(subscription.endDate);
    endDate.setUTCHours(0, 0, 0, 0);

    if (skipDate < today) {
      return res.status(400).json({
        success: false,
        message: "You cannot skip a meal in the past.",
      });
    }

    if (skipDate < startDate || skipDate > endDate) {
      return res.status(400).json({
        success: false,
        message: "The selected date is outside your subscription period.",
      });
    }

    const weekdays = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];

    const selectedWeekday = weekdays[skipDate.getUTCDay()];

    if (!subscription.selectedDays.includes(selectedWeekday)) {
      return res.status(400).json({
        success: false,
        message: "Your subscription is not scheduled for this day.",
      });
    }

    const alreadySkipped = subscription.skippedMeals.some((item) => {
      const existingDate = new Date(item.date);
      existingDate.setUTCHours(0, 0, 0, 0);

      return (
        existingDate.getTime() === skipDate.getTime() &&
        item.mealType === mealType
      );
    });

    if (alreadySkipped) {
      return res.status(400).json({
        success: false,
        message: "This meal has already been skipped.",
      });
    }

    subscription.skippedMeals.push({
      date: skipDate,
      mealType,
      reason:
        typeof reason === "string" ? reason.trim() : "",
    });

    // Also update the scheduled delivery record.
    const delivery = subscription.deliveryRecords.find((item) => {
      const deliveryDate = new Date(item.deliveryDate);
      deliveryDate.setUTCHours(0, 0, 0, 0);

      return (
        deliveryDate.getTime() === skipDate.getTime() &&
        (item.mealType === mealType ||
          item.mealType === "all_meals" ||
          mealType === "all_meals")
      );
    });

    if (delivery && delivery.status === "pending") {
      delivery.status = "skipped";
      delivery.note = reason || "Skipped by customer";

      delivery.statusHistory.push({
        status: "skipped",
        note: delivery.note,
        updatedAt: new Date(),
        updatedBy: customerId,
      });
    }

    await subscription.save();

    await notifyProvider(subscription, {
      title: "Subscription Meal Skipped",
      message: `A customer skipped ${mealType.replace(/_/g, " ")} for ${date}.`,
    });

    return res.status(200).json({
      success: true,
      message: "Meal skipped successfully.",
      subscription,
    });
  } catch (error) {
    console.error("Skip Subscription Meal Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to skip meal.",
    });
  }
};

// PROVIDER UPDATES AN INDIVIDUAL SUBSCRIPTION DELIVERY
export const updateSubscriptionDeliveryStatus = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { deliveryRecordId } = req.params;
    const { status, note } = req.body || {};

    const validStatuses = [
      "preparing",
      "out_for_delivery",
      "delivered",
      "ready_for_pickup",
      "picked_up",
      "missed",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery status.",
      });
    }

    const provider = await ProviderProfile.findOne({
      user: userId,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const subscription = await Subscription.findOne({
      _id: req.params.subscriptionId,
      providerProfile: provider._id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    if (subscription.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Only active subscriptions can have delivery updates.",
      });
    }

    const delivery = subscription.deliveryRecords.id(
      deliveryRecordId
    );

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: "Scheduled delivery not found.",
      });
    }

    // DATE RESTRICTION: ALLOW TODAY AND TOMORROW ONLY
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const mealDate = new Date(delivery.deliveryDate);
    mealDate.setHours(0, 0, 0, 0);

    if (mealDate > tomorrow) {
      return res.status(403).json({
        success: false,
        message:
          "You can update meals only for today and tomorrow. Future meals are locked.",
      });
    }

    if (
      ["delivered", "picked_up", "skipped", "missed"].includes(
        delivery.status
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "This delivery is already closed and cannot be updated.",
      });
    }

    const allowedTransitions =
      subscription.fulfillmentMethod === "pickup"
        ? {
            pending: ["preparing"],
            preparing: ["ready_for_pickup"],
            ready_for_pickup: ["picked_up"],
          }
        : {
            pending: ["preparing"],
            preparing: ["out_for_delivery"],
            out_for_delivery: ["delivered"],
          };

    const allowedNextStatuses =
      allowedTransitions[delivery.status] || [];

    if (!allowedNextStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change delivery status from ${delivery.status} to ${status}.`,
      });
    }

    delivery.status = status;
    delivery.note =
      typeof note === "string" ? note.trim() : "";

    delivery.statusHistory.push({
      status,
      note: delivery.note,
      updatedAt: new Date(),
      updatedBy: userId,
    });

    if (status === "delivered" || status === "picked_up") {
      delivery.deliveredAt = new Date();
    }

    await subscription.save();

    await createNotification({
      recipient: subscription.customer,
      recipientRole: "customer",
      title: "Subscription Delivery Updated",
      message: `Your ${delivery.mealType.replace(/_/g, " ")} delivery is now ${status.replace(/_/g, " ")}.`,
      type: "subscription",
      link: "/my-subscriptions",
    });

    return res.status(200).json({
      success: true,
      message: "Delivery status updated successfully.",
      subscription,
      delivery,
    });
  } catch (error) {
    console.error(
      "Update Subscription Delivery Status Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update delivery status.",
    });
  }
};