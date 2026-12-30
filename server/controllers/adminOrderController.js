import mongoose from "mongoose";
import Order from "../models/Order.js";

export const getAdminOrders = async (req, res) => {
  try {
    const {
      search = "",
      orderStatus = "",
      paymentStatus = "",
      page = 1,
      limit = 20,
    } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(100, Math.max(1, Number(limit) || 20));

    const filter = {};

    if (orderStatus) {
      filter.orderStatus = orderStatus;
    }

    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    if (search.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      const matchingUsers = await mongoose.model("User").find({
        $or: [
          { name: regex },
          { email: regex },
          { phone: regex },
        ],
      }).select("_id");

      filter.$or = [
        { orderNumber: regex },
        { customer: { $in: matchingUsers.map((user) => user._id) } },
      ];
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .populate("customer", "name email phone")
        .populate("provider", "name email businessName")
        .populate("providerProfile", "businessName")
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber)
        .lean(),

      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        orders,
        totalOrders,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalOrders / limitNumber),
      },
    });
  } catch (error) {
    console.error("Admin orders error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch orders.",
    });
  }
};

export const getAdminOrderDetails = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findById(orderId)
      .populate("customer", "name email phone")
      .populate("provider", "name email phone businessName")
      .populate("providerProfile", "businessName address")
      .populate("items.foodItem", "name image")
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Admin order details error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch order details.",
    });
  }
};