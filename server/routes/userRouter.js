import express from "express";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../controllers/addressController.js";

import { updateUserProfile } from "../controllers/userController.js";

const router = express.Router();


// Get logged-in user's profile
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Profile accessed successfully!",
    data: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
    },
  });
});

router.patch(
  "/profile",
  protect,
  authorizeRoles("customer"),
  updateUserProfile
);

// Update customer profile will be added in a later step.


// Customer address management
router.get(
  "/addresses",
  protect,
  authorizeRoles("customer"),
  getAddresses
);

router.post(
  "/addresses",
  protect,
  authorizeRoles("customer"),
  addAddress
);

router.patch(
  "/addresses/:addressId",
  protect,
  authorizeRoles("customer"),
  updateAddress
);

router.delete(
  "/addresses/:addressId",
  protect,
  authorizeRoles("customer"),
  deleteAddress
);

router.patch(
  "/addresses/:addressId/default",
  protect,
  authorizeRoles("customer"),
  setDefaultAddress
);


// Customer dashboard
router.get(
  "/customer-dashboard",
  protect,
  authorizeRoles("customer"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to the customer dashboard!",
    });
  }
);


// Provider dashboard
router.get(
  "/provider-dashboard",
  protect,
  authorizeRoles("provider"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to the provider dashboard!",
    });
  }
);


// Admin dashboard
router.get(
  "/admin-dashboard",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to the admin dashboard!",
    });
  }
);

export default router;