import express from "express";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  createSubscription,
  getMySubscriptions,
  getSubscriptionDetails,
  getProviderSubscriptions,
  updateSubscriptionStatus,
  cancelSubscription,
  pauseSubscription,
  resumeSubscription,
  skipSubscriptionMeal,
  updateSubscriptionDeliveryStatus,
} from "../controllers/subscriptionController.js";

const router = express.Router();

// CUSTOMER SUBSCRIPTION ROUTES

// Create a subscription
router.post(
  "/",
  protect,
  authorizeRoles("customer"),
  createSubscription
);

// Get all subscriptions of logged-in customer
router.get(
  "/my",
  protect,
  authorizeRoles("customer"),
  getMySubscriptions
);

// Get a single subscription's details
router.get(
  "/:subscriptionId",
  protect,
  authorizeRoles("customer", "provider"),
  getSubscriptionDetails
);

// Cancel a customer subscription
router.patch(
  "/:subscriptionId/cancel",
  protect,
  authorizeRoles("customer"),
  cancelSubscription
);

// PROVIDER SUBSCRIPTION ROUTES

// Get subscriptions received by provider
router.get(
  "/provider/my",
  protect,
  authorizeRoles("provider"),
  getProviderSubscriptions
);

// Accept or reject a subscription request
router.patch(
  "/:subscriptionId/status",
  protect,
  authorizeRoles("provider"),
  updateSubscriptionStatus
);

// Update an individual scheduled meal delivery
router.patch(
  "/:subscriptionId/deliveries/:deliveryRecordId/status",
  protect,
  authorizeRoles("provider"),
  updateSubscriptionDeliveryStatus
);

// CUSTOMER SUBSCRIPTION ACTIONS

// Pause customer subscription
router.patch(
  "/:subscriptionId/pause",
  protect,
  authorizeRoles("customer"),
  pauseSubscription
);

// Resume customer subscription
router.patch(
  "/:subscriptionId/resume",
  protect,
  authorizeRoles("customer"),
  resumeSubscription
);

// Skip a subscription meal
router.post(
  "/:subscriptionId/skip-meal",
  protect,
  authorizeRoles("customer"),
  skipSubscriptionMeal
);

export default router;