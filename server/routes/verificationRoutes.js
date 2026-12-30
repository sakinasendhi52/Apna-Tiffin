import express from "express";

import {
  uploadVerificationDocument,
  submitVerification,
} from "../controllers/verificationController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Upload verification document.
router.post(
  "/upload-document",
  protect,
  authorizeRoles("provider"),
  upload.single("document"),
  uploadVerificationDocument
);

// Submit application for admin review.
router.post(
  "/submit",
  protect,
  authorizeRoles("provider"),
  submitVerification
);

export default router;