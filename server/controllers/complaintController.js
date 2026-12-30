import mongoose from "mongoose";
import Complaint from "../models/Complaint.js";
import Order from "../models/Order.js";
import { notifyAdmins } from "../utils/notificationService.js";

export const createComplaint = async (req, res) => {
  try {
    const { subject, description, category, order } = req.body;

    const userId = req.user._id;
    const role = req.user.role;

    if (!["customer", "provider"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Only customers and providers can submit complaints.",
      });
    }

    if (!subject?.trim() || !description?.trim() || !category) {
      return res.status(400).json({
        success: false,
        message: "Subject, description and category are required.",
      });
    }

    const validCategories = [
      "food_quality",
      "delivery",
      "payment",
      "provider",
      "order",
      "subscription",
      "other",
    ];

    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint category.",
      });
    }

    let orderData = null;
    let customer = null;
    let provider = null;

    if (order) {
      if (!mongoose.Types.ObjectId.isValid(order)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order ID.",
        });
      }

      orderData = await Order.findById(order);

      if (!orderData) {
        return res.status(404).json({
          success: false,
          message: "Order not found.",
        });
      }

      const isCustomer =
        orderData.customer.toString() === userId.toString();

      const isProvider =
        orderData.provider.toString() === userId.toString();

      if (!isCustomer && !isProvider) {
        return res.status(403).json({
          success: false,
          message: "You cannot complain about this order.",
        });
      }

      customer = orderData.customer;
      provider = orderData.provider;
    } else {
      if (role === "customer") customer = userId;
      if (role === "provider") provider = userId;
    }

    // Create complaint
    const complaint = await Complaint.create({
      submittedBy: userId,
      submittedByRole: role,
      customer,
      provider,
      order: orderData?._id || null,
      subject: subject.trim(),
      description: description.trim(),
      category,
    });

    // Notify all admins
    await notifyAdmins({
      title: "New Complaint Received",
      message: `A ${role} has submitted a new complaint: ${complaint.subject}`,
      type: "complaint",
      link: "/admin/complaints",
    });

    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully.",
      data: complaint,
    });
  } catch (error) {
    console.error("Create complaint error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit complaint.",
    });
  }
};

export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      submittedBy: req.user._id,
    })
      .populate("order", "orderNumber orderStatus")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: complaints,
    });
  } catch (error) {
    console.error("Get my complaints error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch complaints.",
    });
  }
};

export const getMyComplaintDetails = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.complaintId,
      submittedBy: req.user._id,
    })
      .populate("order", "orderNumber orderStatus")
      .populate("reviewedBy", "name");

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    console.error("Get complaint details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch complaint details.",
    });
  }
};