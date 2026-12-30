import mongoose from "mongoose";

const subscriptionPlanSchema = new mongoose.Schema(
  {
    // Provider who created this plan
    providerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProviderProfile",
      required: true,
      index: true,
    },

    // Basic plan information
    name: {
      type: String,
      required: [true, "Plan name is required."],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Plan description is required."],
      trim: true,
      maxlength: 1000,
    },

    // Subscription frequency
    planType: {
      type: String,
      enum: ["daily", "weekly", "monthly", "custom"],
      required: true,
    },

    // Meal information
    mealType: {
      type: String,
      enum: ["breakfast", "lunch", "dinner", "snacks", "all_meals"],
      required: true,
    },

    foodType: {
      type: String,
      enum: ["veg", "non_veg", "vegan", "jain"],
      required: true,
    },

    // Number of meals included in the plan
    mealsPerWeek: {
      type: Number,
      min: 1,
      max: 21,
      default: 7,
    },

    // Plan duration
    durationDays: {
      type: Number,
      required: true,
      min: 1,
    },

    // Plan price in INR
    price: {
      type: Number,
      required: true,
      min: 1,
    },

    // Food items included in this plan
    foodItems: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "FoodItem",
      },
    ],

    // Allowed weekdays for meals
    availableDays: [
      {
        type: String,
        enum: [
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "friday",
          "saturday",
          "sunday",
        ],
      },
    ],

    // Delivery and pickup options
    deliveryAvailable: {
      type: Boolean,
      default: true,
    },

    pickupAvailable: {
      type: Boolean,
      default: false,
    },

    // Maximum number of customers for this plan
    maxSubscribers: {
      type: Number,
      default: 50,
      min: 1,
    },

    // Plan availability
    isActive: {
      type: Boolean,
      default: true,
    },

    // Optional plan image
    image: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Improve provider plan searches
subscriptionPlanSchema.index({
  providerProfile: 1,
  isActive: 1,
});

const SubscriptionPlan = mongoose.model(
  "SubscriptionPlan",
  subscriptionPlanSchema
);

export default SubscriptionPlan;