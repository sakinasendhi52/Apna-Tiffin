import mongoose from "mongoose";

const foodItemSchema = new mongoose.Schema(
  {
    // Provider who owns this food item
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProviderProfile",
      required: true,
      index: true,
    },

    // Food category
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FoodCategory",
      required: true,
    },

    // Basic food information
    name: {
      type: String,
      required: [true, "Food name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Food description is required"],
      trim: true,
      maxlength: 1000,
    },

    // Pricing
    price: {
      type: Number,
      required: true,
      min: 1,
    },

    // Food classification
    foodType: {
      type: String,
      enum: ["veg", "non_veg", "vegan", "jain"],
      required: true,
    },

    mealType: {
      type: String,
      enum: [
        "breakfast",
        "lunch",
        "snacks",
        "dinner",
        "other",
      ],
      required: true,
    },

    // Food ingredients
    ingredients: {
      type: [String],
      default: [],
    },

    // Allergen information
    allergens: {
      type: [String],
      default: [],
    },

    // Food preparation details
    preparationTime: {
      type: Number,
      required: true,
      min: 1,
    },

    servingSize: {
      type: String,
      trim: true,
      default: "1 serving",
    },

    // Food image URL
    image: {
      type: String,
      default: "",
    },

    // Cloudinary public ID, used when replacing or deleting images
    imagePublicId: {
      type: String,
      default: "",
    },

    // Daily kitchen capacity for this food item
    dailyCapacity: {
      type: Number,
      default: 50,
      min: 1,
    },

    // Food availability
    isAvailable: {
      type: Boolean,
      default: true,
    },

    // Admin moderation
    moderationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    moderationReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Useful indexes for searching food items
foodItemSchema.index({ provider: 1, isAvailable: 1 });
foodItemSchema.index({ category: 1, isAvailable: 1 });
foodItemSchema.index({ foodType: 1, mealType: 1 });

const FoodItem = mongoose.model("FoodItem", foodItemSchema);

export default FoodItem;