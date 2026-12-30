import express from "express";

import {
  createOrder,
  getMyOrders,
  getOrderDetails,
  cancelOrder,
  getProviderOrders,
  updateOrderDecision,
  updateProviderOrderStatus,
} from "../controllers/orderController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// CUSTOMER ORDER ROUTES
// ==========================================

// Customer order history.
router.get(
  "/my-orders",
  protect,
  authorizeRoles("customer"),
  getMyOrders
);

// ==========================================
// PROVIDER ORDER ROUTES
// ==========================================

// IMPORTANT: Keep this BEFORE /:orderId.
router.get(
  "/orders",
  protect,
  authorizeRoles("provider"),
  getProviderOrders
);

// Accept or reject an order.
router.patch(
  "/:orderId/decision",
  protect,
  authorizeRoles("provider"),
  updateOrderDecision
);

// Update order preparation and delivery status.
router.patch(
  "/:orderId/status",
  protect,
  authorizeRoles("provider"),
  updateProviderOrderStatus
);

// ==========================================
// CUSTOMER ORDER ROUTES
// ==========================================

// Individual order details.
router.get(
  "/:orderId",
  protect,
  authorizeRoles("customer"),
  getOrderDetails
);

// Place a new individual food order.
router.post(
  "/",
  protect,
  authorizeRoles("customer"),
  createOrder
);

// Cancel an individual order.
router.patch(
  "/:orderId/cancel",
  protect,
  authorizeRoles("customer"),
  cancelOrder
);

export default router;