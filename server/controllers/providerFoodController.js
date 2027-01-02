import FoodItem from "../models/FoodItem.js";
import ProviderProfile from "../models/ProviderProfile.js";
import cloudinary from "../config/cloudinary.js";

// Helper: Get logged-in provider's profile
const getProvider = async (req) => {
  const userId = req.user?.id || req.user?._id;

  if (!userId) {
    return null;
  }

  return await ProviderProfile.findOne({ user: userId });
};

// Escape special characters in search input
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// ==========================================
// GET PROVIDER FOOD ITEMS
// ==========================================
export const getProviderFoodItems = async (req, res) => {
  try {
    const provider = await getProvider(req);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found",
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const { search, category, foodType, mealType, moderationStatus } =
      req.query;

    const filter = {
      provider: provider._id,
    };

    if (category) {
      filter.category = category;
    }

    if (foodType) {
      filter.foodType = foodType;
    }

    if (mealType) {
      filter.mealType = mealType;
    }

    if (moderationStatus) {
      filter.moderationStatus = moderationStatus;
    }

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { name: searchRegex },
        { description: searchRegex },
      ];
    }

    const skip = (page - 1) * limit;

    const [foodItems, total] = await Promise.all([
      FoodItem.find(filter)
        .populate("category", "name slug")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      FoodItem.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: foodItems.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      foodItems,
    });
  } catch (error) {
    console.error("Get provider food items error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch food items",
      error: error.message,
    });
  }
};

// ==========================================
// CREATE PROVIDER FOOD ITEM
// ==========================================
export const createProviderFoodItem = async (req, res) => {
  try {
    const provider = await getProvider(req);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found",
      });
    }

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
      image,
      imagePublicId,
      dailyCapacity,
      isAvailable,
    } = req.body;

    const foodItem = await FoodItem.create({
      provider: provider._id,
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
      image,
      imagePublicId,
      dailyCapacity,
      isAvailable,
      moderationStatus: "pending",
    });

    const populatedFoodItem = await FoodItem.findById(foodItem._id)
      .populate("category", "name slug");

    return res.status(201).json({
      success: true,
      message: "Food item created successfully. Waiting for admin approval.",
      foodItem: populatedFoodItem,
    });
  } catch (error) {
    console.error("Create provider food item error:", error);

    return res.status(400).json({
      success: false,
      message: "Failed to create food item",
      error: error.message,
    });
  }
};

// ==========================================
// UPDATE PROVIDER FOOD ITEM
// ==========================================
export const updateProviderFoodItem = async (req, res) => {
  try {
    const provider = await getProvider(req);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found",
      });
    }

    const { foodItemId } = req.params;

    const foodItem = await FoodItem.findOne({
      _id: foodItemId,
      provider: provider._id,
    });

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: "Food item not found",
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
      "image",
      "imagePublicId",
      "dailyCapacity",
      "isAvailable",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        foodItem[field] = req.body[field];
      }
    });

    // Only send the item for re-approval when its food details change.
    // Hiding or showing an approved item should not reset its approval.

    const isAvailabilityOnlyUpdate = Object.keys(req.body).every(
      (field) => field === "isAvailable"
    );

    if (!isAvailabilityOnlyUpdate) {
      foodItem.moderationStatus = "pending";
      foodItem.moderationReason = "";
      foodItem.reviewedBy = null;
      foodItem.reviewedAt = null;
    }

    await foodItem.save();

    const updatedFoodItem = await FoodItem.findById(foodItem._id)
      .populate("category", "name slug");

    return res.status(200).json({
      success: true,
      message: "Food item updated successfully. Waiting for admin approval.",
      foodItem: updatedFoodItem,
    });
  } catch (error) {
    console.error("Update provider food item error:", error);

    return res.status(400).json({
      success: false,
      message: "Failed to update food item",
      error: error.message,
    });
  }
};

// ==========================================
// DELETE PROVIDER FOOD ITEM
// ==========================================
export const deleteProviderFoodItem = async (req, res) => {
  try {
    const provider = await getProvider(req);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found",
      });
    }

    const { foodItemId } = req.params;

    const foodItem = await FoodItem.findOne({
      _id: foodItemId,
      provider: provider._id,
    });

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: "Food item not found",
      });
    }

    await FoodItem.deleteOne({
      _id: foodItemId,
      provider: provider._id,
    });

    return res.status(200).json({
      success: true,
      message: "Food item deleted successfully",
    });
  } catch (error) {
    console.error("Delete provider food item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete food item",
      error: error.message,
    });
  }
};

// ==========================================
// UPLOAD PROVIDER FOOD ITEM IMAGE
// ==========================================
export const uploadProviderFoodItemImage = async (req, res) => {
  try {
    const provider = await getProvider(req);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found",
      });
    }

    const { foodItemId } = req.params;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image to upload.",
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

    // Upload image to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "apna-tiffin/food-items",
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      stream.end(req.file.buffer);
    });

    // Delete previous image if one exists
    if (foodItem.imagePublicId) {
      await cloudinary.uploader.destroy(foodItem.imagePublicId);
    }

    foodItem.image = uploadResult.secure_url;
    foodItem.imagePublicId = uploadResult.public_id;

    // Require admin review after image update
    foodItem.moderationStatus = "pending";
    foodItem.moderationReason = "";
    foodItem.reviewedBy = null;
    foodItem.reviewedAt = null;

    await foodItem.save();

    return res.status(200).json({
      success: true,
      message: "Food item image uploaded successfully.",
      foodItemId: foodItem._id,
      image: foodItem.image,
      imagePublicId: foodItem.imagePublicId,
    });
  } catch (error) {
    console.error("Food item image upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload food item image.",
      error: error.message,
    });
  }
};