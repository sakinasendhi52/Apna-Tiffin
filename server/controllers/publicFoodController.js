import FoodItem from "../models/FoodItem.js";
import FoodCategory from "../models/FoodCategory.js";
import ProviderProfile from "../models/ProviderProfile.js";

// ========================================
// GET PUBLIC FOOD CATEGORIES
// ========================================
export const getPublicFoodCategories = async (req, res) => {
  try {
    const categories = await FoodCategory.find({
      isActive: true,
    }).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      data: categories,
      count: categories.length,
    });
  } catch (error) {
    console.error("Get Public Food Categories:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch food categories.",
      error: error.message,
    });
  }
};

// ========================================
// GET PUBLIC FOOD ITEMS
// ========================================
export const getPublicFoodItems = async (req, res) => {
  try {
    const {
      category,
      foodType,
      mealType,
      city,
      locality,
      pincode,
      deliveryAvailable,
      pickupAvailable,
      search,
      page = 1,
      limit = 12,
    } = req.query;

    // Find approved providers
    const providerFilter = {
      verificationStatus: "approved",
    };

    if (city) {
      providerFilter["address.city"] = new RegExp(city, "i");
    }

    if (locality) {
      providerFilter["address.locality"] = new RegExp(locality, "i");
    }

    if (pincode) {
      providerFilter["address.pincode"] = pincode;
    }

    if (deliveryAvailable === "true") {
      providerFilter.deliveryAvailable = true;
    }

    if (pickupAvailable === "true") {
      providerFilter.pickupAvailable = true;
    }

    const providers = await ProviderProfile.find(
      providerFilter
    ).select("_id");

    const providerIds = providers.map((provider) => provider._id);

    const filter = {
      provider: { $in: providerIds },
      moderationStatus: "approved",
      isAvailable: true,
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

    if (search) {
      filter.name = {
        $regex: search,
        $options: "i",
      };
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const currentLimit = Math.min(
      100,
      Math.max(1, Number(limit) || 12)
    );

    const skip = (currentPage - 1) * currentLimit;

    const [foodItems, total] = await Promise.all([
      FoodItem.find(filter)
        .populate("category", "name slug description image")
        .populate(
          "provider",
          "businessName description address profileImage deliveryAvailable pickupAvailable verificationStatus isAvailable isAcceptingOrders"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(currentLimit),

      FoodItem.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: foodItems.length,
      total,
      page: currentPage,
      totalPages: Math.ceil(total / currentLimit),
      foodItems,
    });
  } catch (error) {
    console.error("Get Public Food Items:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch public food items.",
      error: error.message,
    });
  }
};

// ========================================
// GET PUBLIC FOOD ITEM DETAILS
// ========================================
export const getPublicFoodItemDetails = async (req, res) => {
  try {
    const providers = await ProviderProfile.find({
      verificationStatus: "approved",
    }).select("_id");

    const providerIds = providers.map(
      (provider) => provider._id
    );

    const foodItem = await FoodItem.findOne({
      _id: req.params.foodItemId,
      provider: { $in: providerIds },
      moderationStatus: "approved",
      isAvailable: true,
    })
      .populate("category", "name slug description image")
      .populate(
        "provider",
        "businessName description address profileImage deliveryAvailable pickupAvailable verificationStatus isAvailable isAcceptingOrders"
      );

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: "Food item not found or unavailable.",
      });
    }

    return res.status(200).json({
      success: true,
      foodItem,
    });
  } catch (error) {
    console.error("Get Public Food Item Details:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch food item details.",
      error: error.message,
    });
  }
};