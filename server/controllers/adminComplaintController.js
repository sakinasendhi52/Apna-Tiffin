import mongoose from "mongoose";
import Complaint from "../models/Complaint.js";
import User from "../models/User.js";
import { createNotification } from "../utils/notificationService.js";

export const getAdminComplaints = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      priority = "",
      page = 1,
      limit = 20,
    } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(100, Math.max(1, Number(limit) || 20));

    const filter = {};

    if (["open", "in_review", "resolved", "rejected"].includes(status)) {
      filter.status = status;
    }

    if (["low", "medium", "high"].includes(priority)) {
      filter.priority = priority;
    }

    if (search.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      const matchingUsers = await User.find({
        $or: [
          { name: regex },
          { email: regex },
          { phone: regex },
        ],
      }).select("_id");

      filter.$or = [
        { subject: regex },
        { description: regex },
        { customer: { $in: matchingUsers.map((user) => user._id) } },
      ];
    }

    const [complaints, totalComplaints] = await Promise.all([
      Complaint.find(filter)
        .populate("customer", "name email phone")
        .populate("provider", "name email businessName")
        .populate("order", "orderNumber")
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber)
        .lean(),

      Complaint.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        complaints,
        totalComplaints,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalComplaints / limitNumber),
      },
    });
  } catch (error) {
    console.error("Admin complaints error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch complaints.",
    });
  }
};

export const getAdminComplaintDetails = async (req, res) => {
  try {
    const { complaintId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(complaintId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const complaint = await Complaint.findById(complaintId)
      .populate("submittedBy", "name email")
      .populate("customer", "name email phone")
      .populate("provider", "name email phone businessName")
      .populate("order", "orderNumber orderStatus pricing")
      .populate("reviewedBy", "name email")
      .lean();

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    console.error("Admin complaint details error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch complaint details.",
    });
  }
};

export const updateAdminComplaint = async (req, res) => {
  try {
    const { complaintId } = req.params;
    const { status, priority, adminRemarks } = req.body;

    if (!mongoose.Types.ObjectId.isValid(complaintId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const complaint = await Complaint.findById(complaintId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    if (
      status !== undefined &&
      !["open", "in_review", "resolved", "rejected"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status.",
      });
    }

    if (
      priority !== undefined &&
      !["low", "medium", "high"].includes(priority)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint priority.",
      });
    }

    if (
      adminRemarks !== undefined &&
      (typeof adminRemarks !== "string" || adminRemarks.length > 2000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid admin remarks.",
      });
    }

    if (status !== undefined) {
      complaint.status = status;

      if (status === "resolved") {
        complaint.resolvedAt = new Date();
      } else {
        complaint.resolvedAt = null;
      }

      complaint.reviewedBy = req.user._id;
    }

    if (priority !== undefined) {
      complaint.priority = priority;
    }

    if (adminRemarks !== undefined) {
      complaint.adminRemarks = adminRemarks.trim();
      complaint.reviewedBy = req.user._id;
    }

    await complaint.save();

    // Notify the person who submitted the complaint
    if (complaint.submittedBy) {
      await createNotification({
        recipient: complaint.submittedBy,
        recipientRole: complaint.submittedByRole,
        title: "Complaint Updated",
        message: `Your complaint "${complaint.subject}" has been updated. Current status: ${complaint.status.replace("_", " ")}.`,
        type: "complaint",
        link:
          complaint.submittedByRole === "provider"
            ? "/provider/complaints"
            : "/complaints",
      });
    }

    res.status(200).json({
      success: true,
      message: "Complaint updated successfully.",
      data: complaint,
    });
  } catch (error) {
    console.error("Update complaint error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update complaint.",
    });
  }
};