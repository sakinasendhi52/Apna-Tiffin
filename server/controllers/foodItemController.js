import mongoose from "mongoose";
import FoodItem from "../models/FoodItem.js";
import FoodCategory from "../models/FoodCategory.js";
import ProviderProfile from "../models/ProviderProfile.js";
import {
  uploadFoodImage,
  deleteFoodImage,
} from "../services/foodImageService.js";

// Helper: Escape special characters in search text
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Helper: Validate array fields
const isStringArray = (value) => {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string")
  );
};

// CREATE FOOD ITEM
export const createFoodItem = async (req, res) => {
  try {
    const {
      category,
      name,
      description,
      price,
      foodType,
      mealType,
      ingredients,
      allergens,
      preparationTime,
      servingSize,
      dailyCapacity,
    } = req.body;

    // Find provider profile
    const provider = await ProviderProfile.findOne({
      user: req.user._id,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    // Only approved providers can add food items
    if (provider.verificationStatus !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Your provider account must be approved before adding food items.",
      });
    }

    // Required fields
    if (
      !category ||
      !name ||
      !description ||
      price === undefined ||
      !foodType ||
      !mealType ||
      preparationTime === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required food item details.",
      });
    }

    // Validate category
    const categoryExists = await FoodCategory.findOne({
      _id: category,
      isActive: true,
    });

    if (!categoryExists) {
      return res.status(400).json({
        success: false,
        message: "Invalid or inactive food category.",
      });
    }

    // Validate array fields
    if (
      ingredients !== undefined &&
      !isStringArray(ingredients)
    ) {
      return res.status(400).json({
        success: false,
        message: "Ingredients must be an array of strings.",
      });
    }

    if (
      allergens !== undefined &&
      !isStringArray(allergens)
    ) {
      return res.status(400).json({
        success: false,
        message: "Allergens must be an array of strings.",
      });
    }

    // Create food item
    const foodItem = await FoodItem.create({
      provider: provider._id,
      category,
      name,
      description,
      price,
      foodType,
      mealType,
      ingredients: ingredients || [],
      allergens: allergens || [],
      preparationTime,
      servingSize,
      dailyCapacity,
      // New food items require admin approval
      moderationStatus: "pending",
      moderationReason: "",
      reviewedBy: null,
      reviewedAt: null,
    });

    return res.status(201).json({
      success: true,
      message: "Food item created successfully. Waiting for admin approval.",
      data: foodItem,
    });
  } catch (error) {
    console.error("Create food item error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create food item.",
      error: error.message,
    });
  }
};

// GET PROVIDER'S FOOD ITEMS
export const getProviderFoodItems = async (req, res) => {
  try {
    const provider = await ProviderProfile.findOne({
      user: req.user._id,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const {
      search,
      category,
      foodType,
      mealType,
      page = 1,
      limit = 20,
    } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(
      100,
      Math.max(1, Number(limit) || 20)
    );

    const filter = {
      provider: provider._id,
    };

    if (search) {
      filter.name = {
        $regex: escapeRegex(search),
        $options: "i",
      };
    }

    if (category) {
      filter.category = category;
    }

    if (foodType) {
      filter.foodType = foodType;
    }

    if (mealType) {
      filter.mealType = mealType;
    }

    const foodItems = await FoodItem.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber);

    const total = await FoodItem.countDocuments(filter);

    return res.status(200).json({
      success: true,
      data: foodItems,
      pagination: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(total / limitNumber),
      },
    });
  } catch (error) {
    console.error("Get provider food items error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch food items.",
    });
  }
};

// UPDATE FOOD ITEM
export const updateFoodItem = async (req, res) => {
  try {
    const { foodItemId } = req.params;

    const provider = await ProviderProfile.findOne({
      user: req.user._id,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const foodItem = await FoodItem.findOne({
      _id: foodItemId,
      provider: provider._id,
    });

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    const allowedFields = [
      "category",
      "name",
      "description",
      "price",
      "foodType",
      "mealType",
      "ingredients",
      "allergens",
      "preparationTime",
      "servingSize",
      "dailyCapacity",
      "isAvailable",
    ];

    // Only update permitted fields
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        foodItem[field] = req.body[field];
      }
    }

    // Validate updated category
    if (req.body.category !== undefined) {
      const categoryExists = await FoodCategory.findOne({
        _id: req.body.category,
        isActive: true,
      });

      if (!categoryExists) {
        return res.status(400).json({
          success: false,
          message: "Invalid or inactive food category.",
        });
      }
    }

    if (
      req.body.ingredients !== undefined &&
      !isStringArray(req.body.ingredients)
    ) {
      return res.status(400).json({
        success: false,
        message: "Ingredients must be an array of strings.",
      });
    }

    if (
      req.body.allergens !== undefined &&
      !isStringArray(req.body.allergens)
    ) {
      return res.status(400).json({
        success: false,
        message: "Allergens must be an array of strings.",
      });
    }

    // Reset moderation if important food details have changed
    const contentFields = [
        "category",
        "name",
        "description",
        "price",
        "foodType",
        "mealType",
        "ingredients",
        "allergens",
        "preparationTime",
        "servingSize",
    ];

    const contentChanged = contentFields.some((field) =>
        Object.prototype.hasOwnProperty.call(req.body, field)
    );

    if (contentChanged && foodItem.moderationStatus !== "pending") {
        foodItem.moderationStatus = "pending";
        foodItem.moderationReason = "";
        foodItem.reviewedBy = null;
        foodItem.reviewedAt = null;
    }

    // Save updated item
    await foodItem.save();

    return res.status(200).json({
      success: true,
      message: "Food item updated successfully.",
      data: foodItem,
    });
  } catch (error) {
    console.error("Update food item error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update food item.",
      error: error.message,
    });
  }
};

// DELETE FOOD ITEM
export const deleteFoodItem = async (req, res) => {
  try {
    const { foodItemId } = req.params;

    const provider = await ProviderProfile.findOne({
      user: req.user._id,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const foodItem = await FoodItem.findOne({
      _id: foodItemId,
      provider: provider._id,
    });

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    await foodItem.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Food item deleted successfully.",
    });
  } catch (error) {
    console.error("Delete food item error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete food item.",
    });
  }
};

export const uploadFoodItemImage = async (req, res) => {
  let uploadedImage = null;

  try {
    const { foodItemId } = req.params;

    // 1. Validate food item ID
    if (!mongoose.Types.ObjectId.isValid(foodItemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food item ID.",
      });
    }

    // 2. Check whether an image was provided
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a food image to upload.",
      });
    }

    // 3. Find provider profile
    const providerProfile = await ProviderProfile.findOne({
      user: req.user._id,
    });

    if (!providerProfile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    // 4. Only approved providers can upload food images
    if (providerProfile.verificationStatus !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Your provider account is not approved.",
      });
    }

    // 5. Find food item belonging to this provider
    const foodItem = await FoodItem.findOne({
      _id: foodItemId,
      provider: providerProfile._id,
    });

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: "Food item not found or you do not own this item.",
      });
    }

    // 6. Upload new image to Cloudinary
    uploadedImage = await uploadFoodImage(req.file.buffer);

    // Keep the previous image details temporarily
    const oldImagePublicId = foodItem.imagePublicId;

    // 7. Save new image details in MongoDB
    foodItem.image = uploadedImage.image;
    foodItem.imagePublicId = uploadedImage.imagePublicId;

    await foodItem.save();

    // 8. Delete previous image after successful database save
    if (oldImagePublicId) {
      try {
        await deleteFoodImage(oldImagePublicId);
      } catch (deleteError) {
        console.error("Old food image deletion failed:", deleteError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Food image uploaded successfully.",
      data: {
        foodItemId: foodItem._id,
        foodName: foodItem.name,
        image: foodItem.image,
        imagePublicId: foodItem.imagePublicId,
      },
    });
  } catch (error) {
    console.error("Food image upload error:", error);

    // Remove newly uploaded image if saving the database record failed
    if (uploadedImage?.imagePublicId) {
      try {
        await deleteFoodImage(uploadedImage.imagePublicId);
      } catch (deleteError) {
        console.error("New food image cleanup failed:", deleteError);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to upload food image.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};