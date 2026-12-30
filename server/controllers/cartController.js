import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import FoodItem from "../models/FoodItem.js";

// Check whether a food item can be added to the cart.
const validateFoodItem = async (foodItemId) => {
  if (!mongoose.Types.ObjectId.isValid(foodItemId)) {
    return {
      error: "Invalid food item ID.",
      status: 400,
    };
  }

  const foodItem = await FoodItem.findOne({
    _id: foodItemId,
    moderationStatus: "approved",
    isAvailable: true,
  }).populate("provider");

  if (!foodItem) {
    return {
      error: "Food item not found or currently unavailable.",
      status: 404,
    };
  }

  const provider = foodItem.provider;

  if (
    !provider ||
    provider.verificationStatus !== "approved" ||
    !provider.isAvailable ||
    !provider.isAcceptingOrders
  ) {
    return {
      error: "This provider is currently not accepting orders.",
      status: 400,
    };
  }

  return { foodItem };
};

// GET /api/cart
// Retrieve customer's cart.
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      customer: req.user._id,
    })
      .populate("providerProfile", "businessName deliveryAvailable pickupAvailable")
      .populate(
        "items.foodItem",
        "name image price dailyCapacity isAvailable moderationStatus"
      );

    return res.status(200).json({
      success: true,
      data: cart || {
        customer: req.user._id,
        providerProfile: null,
        items: [],
      },
    });
  } catch (error) {
    console.error("Get cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your cart.",
    });
  }
};

// POST /api/cart/items
// Add food item to cart.
export const addToCart = async (req, res) => {
  try {
    const { foodItemId, quantity = 1 } = req.body;

    const parsedQuantity = Number(quantity);

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1 ||
      parsedQuantity > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be between 1 and 50.",
      });
    }

    const result = await validateFoodItem(foodItemId);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const foodItem = result.foodItem;

    let cart = await Cart.findOne({
      customer: req.user._id,
    });

    if (!cart) {
      cart = new Cart({
        customer: req.user._id,
        providerProfile: foodItem.provider._id,
        items: [],
      });
    }

    // Prevent items from different providers in one cart.
    if (
      cart.providerProfile &&
      cart.providerProfile.toString() !==
        foodItem.provider._id.toString()
    ) {
      return res.status(409).json({
        success: false,
        message:
          "Your cart already contains food from another provider. Please clear your cart before adding food from this provider.",
      });
    }

    const existingItem = cart.items.find(
      (item) =>
        item.foodItem.toString() === foodItem._id.toString()
    );

    const newQuantity = existingItem
      ? existingItem.quantity + parsedQuantity
      : parsedQuantity;

    if (newQuantity > foodItem.dailyCapacity) {
      return res.status(400).json({
        success: false,
        message: `Only ${foodItem.dailyCapacity} meals are currently available.`,
      });
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        foodItem: foodItem._id,
        quantity: parsedQuantity,
      });
    }

    cart.providerProfile = foodItem.provider._id;

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate("providerProfile", "businessName")
      .populate(
        "items.foodItem",
        "name image price dailyCapacity isAvailable moderationStatus"
      );

    return res.status(200).json({
      success: true,
      message: "Food item added to cart successfully.",
      data: updatedCart,
    });
  } catch (error) {
    console.error("Add to cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add food item to cart.",
    });
  }
};

// PATCH /api/cart/items/:foodItemId
// Update cart item quantity.
export const updateCartItem = async (req, res) => {
  try {
    const { foodItemId } = req.params;
    const quantity = Number(req.body.quantity);

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be between 1 and 50.",
      });
    }

    const result = await validateFoodItem(foodItemId);

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    const foodItem = result.foodItem;

    if (quantity > foodItem.dailyCapacity) {
      return res.status(400).json({
        success: false,
        message: `Only ${foodItem.dailyCapacity} meals are currently available.`,
      });
    }

    const cart = await Cart.findOne({
      customer: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const item = cart.items.find(
      (item) =>
        item.foodItem.toString() === foodItemId
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Food item not found in your cart.",
      });
    }

    item.quantity = quantity;

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate("providerProfile", "businessName")
      .populate(
        "items.foodItem",
        "name image price dailyCapacity isAvailable moderationStatus"
      );

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully.",
      data: updatedCart,
    });
  } catch (error) {
    console.error("Update cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update cart.",
    });
  }
};

// DELETE /api/cart/items/:foodItemId
// Remove one food item from cart.
export const removeFromCart = async (req, res) => {
  try {
    const { foodItemId } = req.params;

    const cart = await Cart.findOne({
      customer: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    const initialLength = cart.items.length;

    cart.items = cart.items.filter(
      (item) =>
        item.foodItem.toString() !== foodItemId
    );

    if (cart.items.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: "Food item not found in your cart.",
      });
    }

    if (cart.items.length === 0) {
      cart.providerProfile = null;
    }

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate("providerProfile", "businessName")
      .populate(
        "items.foodItem",
        "name image price dailyCapacity isAvailable moderationStatus"
      );

    return res.status(200).json({
      success: true,
      message: "Food item removed from cart.",
      data: updatedCart,
    });
  } catch (error) {
    console.error("Remove cart item error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove food item.",
    });
  }
};

// DELETE /api/cart
// Clear entire cart.
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      customer: req.user._id,
    });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Your cart is already empty.",
      });
    }

    cart.items = [];
    cart.providerProfile = null;

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Your cart has been cleared.",
      data: cart,
    });
  } catch (error) {
    console.error("Clear cart error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to clear cart.",
    });
  }
};