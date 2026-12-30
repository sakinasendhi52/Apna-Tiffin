import express from "express";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from "../controllers/cartController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All cart routes require customer authentication.
router.use(protect);
router.use(authorizeRoles("customer"));

// Get customer's cart.
router.get("/", getCart);

// Add food item.
router.post("/items", addToCart);

// Update food item quantity.
router.patch("/items/:foodItemId", updateCartItem);

// Remove food item.
router.delete("/items/:foodItemId", removeFromCart);

// Clear entire cart.
router.delete("/", clearCart);

export default router;