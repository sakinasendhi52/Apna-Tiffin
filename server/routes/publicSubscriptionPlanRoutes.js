import express from "express";

import {
  getPublicSubscriptionPlans,
  getPublicSubscriptionPlanDetails,
} from "../controllers/publicSubscriptionPlanController.js";

const router = express.Router();

// GET all active subscription plans
router.get("/", getPublicSubscriptionPlans);

// GET one subscription plan by ID
router.get("/:planId", getPublicSubscriptionPlanDetails);

export default router;