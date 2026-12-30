import express from "express";

import {
  createComplaint,
  getMyComplaints,
  getMyComplaintDetails,
} from "../controllers/complaintController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("customer", "provider"));

router.post("/", createComplaint);

router.get("/my-complaints", getMyComplaints);

router.get("/:complaintId", getMyComplaintDetails);

export default router;