import mongoose from "mongoose";
import Favorite from "../models/Favorite.js";
import FoodItem from "../models/FoodItem.js";

// @desc    Add a food item to favorites
// @route   POST /api/favorites/:foodItemId
// @access  Customer

export const addFavorite = async (req, res) => {
  try {
    const { foodItemId } = req.params;
    const customerId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(foodItemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food item ID.",
      });
    }

    // Check whether the food item exists and is publicly available.
    const foodItem = await FoodItem.findOne({
      _id: foodItemId,
      moderationStatus: "approved",
      isAvailable: true,
    });

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: "Food item not found or unavailable.",
      });
    }

    // Check whether it is already favorited.
    const existingFavorite = await Favorite.findOne({
      customer: customerId,
      foodItem: foodItemId,
    });

    if (existingFavorite) {
      return res.status(409).json({
        success: false,
        message: "This food item is already in your favorites.",
      });
    }

    const favorite = await Favorite.create({
      customer: customerId,
      foodItem: foodItemId,
    });

    return res.status(201).json({
      success: true,
      message: "Food item added to favorites successfully.",
      data: favorite,
    });
  } catch (error) {
    // Handle duplicate requests safely.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This food item is already in your favorites.",
      });
    }

    console.error("Add Favorite Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add food item to favorites.",
    });
  }
};


// @desc    Remove a food item from favorites
// @route   DELETE /api/favorites/:foodItemId
// @access  Customer

export const removeFavorite = async (req, res) => {
  try {
    const { foodItemId } = req.params;
    const customerId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(foodItemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food item ID.",
      });
    }

    const favorite = await Favorite.findOneAndDelete({
      customer: customerId,
      foodItem: foodItemId,
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: "Favorite food item not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Food item removed from favorites successfully.",
    });
  } catch (error) {
    console.error("Remove Favorite Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove favorite food item.",
    });
  }
};


// @desc    Get customer's favorite food items
// @route   GET /api/favorites
// @access  Customer

export const getMyFavorites = async (req, res) => {
  try {
    const customerId = req.user._id;

    const favorites = await Favorite.find({
      customer: customerId,
    })
      .populate({
        path: "foodItem",
        select:
          "name description price image foodType mealType category provider isAvailable moderationStatus",
        populate: [
          {
            path: "category",
            select: "name slug",
          },
          {
            path: "provider",
            select:
              "businessName address deliveryAvailable pickupAvailable verificationStatus",
          },
        ],
      })
      .sort({ createdAt: -1 });

    // Hide food items that are no longer publicly available.
    const availableFavorites = favorites.filter(
      (favorite) =>
        favorite.foodItem &&
        favorite.foodItem.isAvailable === true &&
        favorite.foodItem.moderationStatus === "approved"
    );

    return res.status(200).json({
      success: true,
      message: "Favorites fetched successfully.",
      totalFavorites: availableFavorites.length,
      data: availableFavorites,
    });
  } catch (error) {
    console.error("Get Favorites Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch favorites.",
    });
  }
};