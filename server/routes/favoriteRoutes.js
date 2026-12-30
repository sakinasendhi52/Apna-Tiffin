import express from "express";

import {
  addFavorite,
  removeFavorite,
  getMyFavorites,
} from "../controllers/favoriteController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get customer's favorite food items
router.get(
  "/",
  protect,
  authorizeRoles("customer"),
  getMyFavorites
);

// Add food item to favorites
router.post(
  "/:foodItemId",
  protect,
  authorizeRoles("customer"),
  addFavorite
);

// Remove food item from favorites
router.delete(
  "/:foodItemId",
  protect,
  authorizeRoles("customer"),
  removeFavorite
);

export default router;