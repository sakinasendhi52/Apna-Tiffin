import express from "express";

import {
  getProviderProfile,
  updateProviderProfile,
  discoverProviders,
  getPublicProviderProfile,
} from "../controllers/providerController.js";

import {
  getProviderFoodItems,
  createProviderFoodItem,
  updateProviderFoodItem,
  deleteProviderFoodItem,
  uploadProviderFoodItemImage,
} from "../controllers/providerFoodController.js";

import {
  getProviderSubscriptionPlans,
  createProviderSubscriptionPlan,
  updateProviderSubscriptionPlan,
  deleteProviderSubscriptionPlan,
  getPublicProviderSubscriptionPlans,
} from "../controllers/providerSubscriptionPlanController.js";

import { protect } from "../middleware/authMiddleware.js";

import foodImageUpload from "../middleware/foodImageUploadMiddleware.js";

const router = express.Router();

// Public Provider Discovery
router.get("/discover", discoverProviders);

// Provider Profile
router.get("/profile", protect, getProviderProfile);
router.put("/profile", protect, updateProviderProfile);

// Provider Food Items
router.get("/food-items", protect, getProviderFoodItems);
router.post("/food-items", protect, createProviderFoodItem);

router.put(
  "/food-items/:foodItemId",
  protect,
  updateProviderFoodItem
);

router.delete(
  "/food-items/:foodItemId",
  protect,
  deleteProviderFoodItem
);

// Provider Food Item Image Upload
router.patch(
  "/food-items/:foodItemId/image",
  protect,
  foodImageUpload.single("image"),
  uploadProviderFoodItemImage
);

// Provider Subscription Plans
router.get(
  "/subscription-plans",
  protect,
  getProviderSubscriptionPlans
);

router.post(
  "/subscription-plans",
  protect,
  createProviderSubscriptionPlan
);

router.put(
  "/subscription-plans/:planId",
  protect,
  updateProviderSubscriptionPlan
);

router.delete(
  "/subscription-plans/:planId",
  protect,
  deleteProviderSubscriptionPlan
);

// Public subscription plans of a provider
router.get(
  "/:providerId/subscription-plans",
  getPublicProviderSubscriptionPlans
);

// Public Individual Provider Profile
router.get("/:providerId", getPublicProviderProfile);

export default router;