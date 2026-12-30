import express from "express";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import { getAdminDashboard } from "../controllers/adminDashboardController.js";

import {
  getPendingVerifications,
  getVerificationDetails,
  getVerificationDocument,
  approveVerification,
  rejectVerification,
} from "../controllers/adminVerificationController.js";

import {
  createFoodCategory,
  getFoodCategories,
  updateFoodCategory,
  deleteFoodCategory,
} from "../controllers/foodCategoryController.js";

import {
  getPendingFoodItems,
  approveFoodItem,
  rejectFoodItem,
} from "../controllers/adminFoodItemController.js";

import {
  getAdminUsers,
  updateUserAccountStatus,
} from "../controllers/adminUserController.js";

import {
  getAdminOrders,
  getAdminOrderDetails,
} from "../controllers/adminOrderController.js";

import {
  getAdminSubscriptions,
  getAdminSubscriptionDetails,
} from "../controllers/adminSubscriptionController.js";

import {
  getAdminComplaints,
  getAdminComplaintDetails,
  updateAdminComplaint,
} from "../controllers/adminComplaintController.js";

const router = express.Router();

// Authentication and admin authorization
router.use(protect);
router.use(authorizeRoles("admin"));

// DASHBOARD
router.get("/dashboard", getAdminDashboard);

// USER MANAGEMENT
router.get("/users", getAdminUsers);
router.patch("/users/:userId/status", updateUserAccountStatus);

// ORDER MANAGEMENT
router.get("/orders", getAdminOrders);
router.get("/orders/:orderId", getAdminOrderDetails);

// SUBSCRIPTION MANAGEMENT
router.get("/subscriptions", getAdminSubscriptions);
router.get(
  "/subscriptions/:subscriptionId",
  getAdminSubscriptionDetails
);

// COMPLAINT MANAGEMENT
router.get("/complaints", getAdminComplaints);
router.get(
  "/complaints/:complaintId",
  getAdminComplaintDetails
);
router.patch(
  "/complaints/:complaintId",
  updateAdminComplaint
);

// PROVIDER VERIFICATION
router.get("/verifications/pending", getPendingVerifications);
router.get(
  "/verifications/:verificationId",
  getVerificationDetails
);
router.get(
  "/verifications/:verificationId/documents/:documentId",
  getVerificationDocument
);
router.post(
  "/verifications/:verificationId/approve",
  approveVerification
);
router.post(
  "/verifications/:verificationId/reject",
  rejectVerification
);

// FOOD CATEGORY MANAGEMENT
router.post("/categories", createFoodCategory);
router.get("/categories", getFoodCategories);
router.patch("/categories/:categoryId", updateFoodCategory);
router.delete("/categories/:categoryId", deleteFoodCategory);

// FOOD MODERATION
router.get("/food-items/pending", getPendingFoodItems);
router.patch("/food-items/:foodItemId/approve", approveFoodItem);
router.patch("/food-items/:foodItemId/reject", rejectFoodItem);

export default router;