import express from "express";

import {
  getPublicFoodItems,
  getPublicFoodItemDetails,
  getPublicFoodCategories,
} from "../controllers/publicFoodController.js";

const router = express.Router();

router.get("/categories", getPublicFoodCategories);
router.get("/", getPublicFoodItems);
router.get("/:foodItemId", getPublicFoodItemDetails);

export default router;