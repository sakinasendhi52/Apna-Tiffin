import mongoose from "mongoose";
import Order from "../models/Order.js";
import FoodItem from "../models/FoodItem.js";
import ProviderProfile from "../models/ProviderProfile.js";
import Cart from "../models/Cart.js";
import { createNotification } from "../utils/notificationService.js";

// Generate a unique, human-readable order number.
const generateOrderNumber = () => {
  const timestamp = Date.now().toString();
  const random = Math.floor(1000 + Math.random() * 9000);

  return `AT-${timestamp}-${random}`;
};

// @desc    Place an individual food order or checkout cart
// @route   POST /api/orders
// @access  Customer
export const createOrder = async (req, res) => {
  try {
    const {
      foodItemId,
      quantity,
      fulfillmentType,
      addressId,
      paymentMethod,
      customerNote,
    } = req.body;

    // 1. Validate common required fields.
    if (!fulfillmentType || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Fulfillment type and payment method are required.",
      });
    }

    if (!["delivery", "pickup"].includes(fulfillmentType)) {
      return res.status(400).json({
        success: false,
        message: "Fulfillment type must be delivery or pickup.",
      });
    }

    if (!["online", "cash"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Payment method must be online or cash.",
      });
    }

    if (
      customerNote !== undefined &&
      (typeof customerNote !== "string" || customerNote.length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: "Customer note must be text with at most 500 characters.",
      });
    }

    // 2. Prepare food items for checkout.
    let requestedItems = [];
    let cart = null;
    let isCartCheckout = false;

    // Direct Order Now checkout.
    if (foodItemId !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(foodItemId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid food item ID.",
        });
      }

      const parsedQuantity = Number(quantity);

      if (
        !Number.isInteger(parsedQuantity) ||
        parsedQuantity < 1 ||
        parsedQuantity > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Quantity must be a whole number between 1 and 50.",
        });
      }

      requestedItems = [
        {
          foodItemId,
          quantity: parsedQuantity,
        },
      ];
    } else {
      // Cart checkout.
      isCartCheckout = true;

      cart = await Cart.findOne({
        customer: req.user._id,
      });

      if (!cart || !cart.items || cart.items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Your cart is empty.",
        });
      }

      requestedItems = cart.items.map((item) => ({
        foodItemId: item.foodItem.toString(),
        quantity: Number(item.quantity),
      }));
    }

    // 3. Validate item quantities and prevent duplicate items.
    const seenFoodIds = new Set();

    for (const item of requestedItems) {
      if (!mongoose.Types.ObjectId.isValid(item.foodItemId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid food item ID in your order.",
        });
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Each item quantity must be between 1 and 50.",
        });
      }

      const normalizedId = item.foodItemId.toString();

      if (seenFoodIds.has(normalizedId)) {
        return res.status(400).json({
          success: false,
          message: "Your order contains duplicate food items.",
        });
      }

      seenFoodIds.add(normalizedId);
    }

    // 4. Retrieve all food items and validate availability.
    const foodIds = requestedItems.map((item) => item.foodItemId);

    const foodItems = await FoodItem.find({
      _id: { $in: foodIds },
      moderationStatus: "approved",
      isAvailable: true,
    }).populate("provider");

    if (foodItems.length !== requestedItems.length) {
      return res.status(400).json({
        success: false,
        message:
          "One or more food items are unavailable. Please refresh your cart.",
      });
    }

    const foodItemMap = new Map(
      foodItems.map((food) => [food._id.toString(), food])
    );

    // 5. Validate provider and ensure all items belong to one provider.
    const providerProfile = foodItems[0].provider;

    if (
      !providerProfile ||
      providerProfile.verificationStatus !== "approved" ||
      !providerProfile.isAvailable ||
      !providerProfile.isAcceptingOrders
    ) {
      return res.status(400).json({
        success: false,
        message: "This provider is currently not accepting orders.",
      });
    }

    for (const food of foodItems) {
      if (
        !food.provider ||
        food.provider._id.toString() !== providerProfile._id.toString()
      ) {
        return res.status(400).json({
          success: false,
          message: "All food items must belong to the same provider.",
        });
      }
    }

    // Confirm that the cart's provider matches its food items.
    if (
      isCartCheckout &&
      (
        !cart.providerProfile ||
        cart.providerProfile.toString() !== providerProfile._id.toString()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Your cart provider information is invalid. Please refresh your cart.",
      });
    }

    // 6. Validate provider fulfillment options.
    if (
      fulfillmentType === "delivery" &&
      !providerProfile.deliveryAvailable
    ) {
      return res.status(400).json({
        success: false,
        message: "This provider does not offer delivery.",
      });
    }

    if (
      fulfillmentType === "pickup" &&
      !providerProfile.pickupAvailable
    ) {
      return res.status(400).json({
        success: false,
        message: "This provider does not offer pickup.",
      });
    }

    // 7. Validate delivery address.
    let deliveryAddress;

    if (fulfillmentType === "delivery") {
      if (!addressId || !mongoose.Types.ObjectId.isValid(addressId)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid delivery address.",
        });
      }

      const selectedAddress = req.user.addresses.id(addressId);

      if (!selectedAddress) {
        return res.status(404).json({
          success: false,
          message: "Selected delivery address was not found.",
        });
      }

      deliveryAddress = {
        fullName: selectedAddress.fullName,
        phone: selectedAddress.phone,
        houseNumber: selectedAddress.houseNumber,
        street: selectedAddress.street,
        locality: selectedAddress.locality,
        landmark: selectedAddress.landmark,
        city: selectedAddress.city,
        state: selectedAddress.state,
        pincode: selectedAddress.pincode,
      };
    }

    // 8. Validate capacity and calculate prices on the server.
    const orderItems = [];
    let subtotal = 0;

    for (const requestedItem of requestedItems) {
      const food = foodItemMap.get(requestedItem.foodItemId.toString());

      if (requestedItem.quantity > food.dailyCapacity) {
        return res.status(400).json({
          success: false,
          message: `Only ${food.dailyCapacity} meals of ${food.name} are currently available.`,
        });
      }

      const unitPrice = food.price;
      const itemTotal = unitPrice * requestedItem.quantity;

      subtotal += itemTotal;

      orderItems.push({
        foodItem: food._id,
        foodName: food.name,
        foodImage: food.image,
        quantity: requestedItem.quantity,
        unitPrice,
        itemTotal,
      });
    }

    // Delivery fee is initially zero.
    const deliveryFee = 0;
    const discount = 0;
    const total = subtotal + deliveryFee - discount;

    // 9. Create the order.
    const order = await Order.create({
      orderNumber: generateOrderNumber(),

      customer: req.user._id,
      provider: providerProfile.user,
      providerProfile: providerProfile._id,

      items: orderItems,

      fulfillmentType,
      deliveryAddress,

      pricing: {
        subtotal,
        deliveryFee,
        discount,
        total,
      },

      paymentMethod,
      paymentStatus: "pending",
      orderStatus: "placed",

      statusHistory: [
        {
          status: "placed",
          note: "Order placed successfully.",
          updatedBy: req.user._id,
        },
      ],

      customerNote: customerNote?.trim() || "",
    });

    // Notify provider about the new order.
    await createNotification({
      recipient: providerProfile.user,
      recipientRole: "provider",
      title: "New Order Received",
      message: `You have received a new order ${order.orderNumber}.`,
      type: "order",
      link: "/provider/orders",
    });

    // 10. Clear the cart only after successful cart order creation.
    if (isCartCheckout) {
      try {
        cart.items = [];
        cart.providerProfile = null;

        await cart.save();
      } catch (cartError) {
        // The order is already created. Do not report the order as failed.
        console.error("Cart clearing error after order creation:", cartError);
      }
    }

    return res.status(201).json({
      success: true,
      message: "Your order has been placed successfully.",
      data: order,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to place your order.",
    });
  }
};

// @desc    Get logged-in customer's order history
// @route   GET /api/orders/my-orders
// @access  Customer

export const getMyOrders = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 10));

    const skip = (page - 1) * limit;

    const filter = {
      customer: req.user._id,
    };

    // Optional order status filter.
    if (req.query.status) {
      const allowedStatuses = [
        "placed",
        "accepted",
        "rejected",
        "preparing",
        "ready",
        "out_for_delivery",
        "delivered",
        "ready_for_pickup",
        "picked_up",
        "cancelled",
      ];

      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status.",
        });
      }

      filter.orderStatus = req.query.status;
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .populate("provider", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Order history retrieved successfully.",
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalOrders / limit),
        totalOrders,
        limit,
      },
      data: orders,
    });
  } catch (error) {
    console.error("Get customer orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order history.",
    });
  }
};

// @desc    Get details of a specific customer order
// @route   GET /api/orders/:orderId
// @access  Customer

export const getOrderDetails = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      customer: req.user._id,
    })
      .populate("provider", "name email")
      .populate("providerProfile", "businessName address")
      .populate("items.foodItem", "name image");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order details retrieved successfully.",
      data: order,
    });
  } catch (error) {
    console.error("Get order details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order details.",
    });
  }
};

// @desc    Cancel a customer order
// @route   PATCH /api/orders/:orderId/cancel
// @access  Customer

export const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { cancellationReason } = req.body;

    // Validate order ID.
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    // Validate cancellation reason.
    if (
      typeof cancellationReason !== "string" ||
      !cancellationReason.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a cancellation reason.",
      });
    }

    if (cancellationReason.trim().length > 300) {
      return res.status(400).json({
        success: false,
        message: "Cancellation reason cannot exceed 300 characters.",
      });
    }

    // Only cancel orders belonging to the logged-in customer.
    // The status and payment conditions prevent invalid or
    // simultaneous cancellation attempts.
    const order = await Order.findOneAndUpdate(
      {
        _id: orderId,
        customer: req.user._id,
        orderStatus: "placed",
        paymentStatus: "pending",
      },
      {
        $set: {
          orderStatus: "cancelled",
          cancellationReason: cancellationReason.trim(),
        },
        $push: {
          statusHistory: {
            status: "cancelled",
            note: cancellationReason.trim(),
            updatedBy: req.user._id,
            updatedAt: new Date(),
          },
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!order) {
      const existingOrder = await Order.findOne({
        _id: orderId,
        customer: req.user._id,
      });

      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: "Order not found.",
        });
      }

      return res.status(400).json({
        success: false,
        message:
          "This order cannot be cancelled. Only unpaid orders with placed status can be cancelled.",
        data: {
          orderStatus: existingOrder.orderStatus,
          paymentStatus: existingOrder.paymentStatus,
        },
      });
    }

    // Notify provider about cancellation.
    await createNotification({
      recipient: order.provider,
      recipientRole: "provider",
      title: "Order Cancelled",
      message: `Order ${order.orderNumber} was cancelled by the customer.`,
      type: "order",
      link: "/provider/orders",
    });

    return res.status(200).json({
      success: true,
      message: "Your order has been cancelled successfully.",
      data: order,
    });
  } catch (error) {
    console.error("Cancel order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel your order.",
    });
  }
};

// @desc    Get orders received by the logged-in provider
// @route   GET /api/providers/orders
// @access  Provider

export const getProviderOrders = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 10));

    const skip = (page - 1) * limit;

    const allowedStatuses = [
      "placed",
      "accepted",
      "rejected",
      "preparing",
      "ready",
      "out_for_delivery",
      "delivered",
      "ready_for_pickup",
      "picked_up",
      "cancelled",
    ];

    const filter = {
      provider: req.user._id,
    };

    // Optional status filtering.
    if (req.query.status) {
      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status.",
        });
      }

      filter.orderStatus = req.query.status;
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .populate("customer", "name email phone")
        .populate("items.foodItem", "name image")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Provider orders retrieved successfully.",
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalOrders / limit),
        totalOrders,
        limit,
      },
      data: orders,
    });
  } catch (error) {
    console.error("Get provider orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve provider orders.",
    });
  }
};

// @desc    Accept or reject an incoming order
// @route   PATCH /api/providers/orders/:orderId/decision
// @access  Provider

export const updateOrderDecision = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { decision, rejectionReason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (!["accepted", "rejected"].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be accepted or rejected.",
      });
    }

    if (
      decision === "rejected" &&
      (typeof rejectionReason !== "string" ||
        !rejectionReason.trim() ||
        rejectionReason.trim().length > 300)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rejection reason (maximum 300 characters).",
      });
    }

    const updateFields = {
      orderStatus: decision,
    };

    const statusNote =
      decision === "accepted"
        ? "Provider accepted the order."
        : `Provider rejected the order: ${rejectionReason.trim()}`;

    const order = await Order.findOneAndUpdate(
      {
        _id: orderId,
        provider: req.user._id,
        orderStatus: "placed",
        paymentStatus: "pending",
      },
      {
        $set: updateFields,
        $push: {
          statusHistory: {
            status: decision,
            note: statusNote,
            updatedBy: req.user._id,
            updatedAt: new Date(),
          },
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!order) {
      const existingOrder = await Order.findOne({
        _id: orderId,
        provider: req.user._id,
      });

      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: "Order not found.",
        });
      }

      return res.status(400).json({
        success: false,
        message:
          "This order cannot be accepted or rejected. Only unpaid orders with placed status can receive a decision.",
        data: {
          orderStatus: existingOrder.orderStatus,
          paymentStatus: existingOrder.paymentStatus,
        },
      });
    }

    // Notify customer about provider's decision.
    await createNotification({
      recipient: order.customer,
      recipientRole: "customer",
      title: decision === "accepted" ? "Order Accepted" : "Order Rejected",
      message:
        decision === "accepted"
          ? `Your order ${order.orderNumber} has been accepted.`
          : `Your order ${order.orderNumber} was rejected. Reason: ${rejectionReason.trim()}`,
      type: "order",
      link: "/my-orders",
    });

    return res.status(200).json({
      success: true,
      message: `Order ${decision} successfully.`,
      data: order,
    });
  } catch (error) {
    console.error("Update order decision error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order decision.",
    });
  }
};

// @desc    Update order preparation and delivery status
// @route   PATCH /api/providers/orders/:orderId/status
// @access  Provider

export const updateProviderOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, note, estimatedDeliveryAt } = req.body;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (typeof status !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid order status.",
      });
    }

    // Find an order belonging to this provider.
    const order = await Order.findOne({
      _id: orderId,
      provider: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // Define valid status transitions.
    const deliveryTransitions = {
      accepted: ["preparing"],
      preparing: ["ready"],
      ready: ["out_for_delivery"],
      out_for_delivery: ["delivered"],
    };

    const pickupTransitions = {
      accepted: ["preparing"],
      preparing: ["ready_for_pickup"],
      ready_for_pickup: ["picked_up"],
    };

    const transitions =
      order.fulfillmentType === "delivery"
        ? deliveryTransitions
        : pickupTransitions;

    const allowedNextStatuses = transitions[order.orderStatus] || [];

    if (!allowedNextStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order status from ${order.orderStatus} to ${status}.`,
      });
    }

    // Validate optional note.
    if (
      note !== undefined &&
      (typeof note !== "string" || note.length > 300)
    ) {
      return res.status(400).json({
        success: false,
        message: "Note must be text with at most 300 characters.",
      });
    }

    // Validate ETA when marking an order out for delivery.
    let deliveryDate = null;

    if (status === "out_for_delivery") {
      if (!estimatedDeliveryAt) {
        return res.status(400).json({
          success: false,
          message: "Please provide an estimated delivery time.",
        });
      }

      deliveryDate = new Date(estimatedDeliveryAt);

      if (
        Number.isNaN(deliveryDate.getTime()) ||
        deliveryDate <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Estimated delivery time must be in the future.",
        });
      }
    }

    // Atomically update only if the order still has the
    // status we checked above.
    const updateFields = {
      orderStatus: status,
    };

    if (status === "out_for_delivery") {
      updateFields.estimatedDeliveryAt = deliveryDate;
    }

    if (status === "delivered" || status === "picked_up") {
      updateFields.deliveredAt = new Date();
    }

    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: orderId,
        provider: req.user._id,
        orderStatus: order.orderStatus,
      },
      {
        $set: updateFields,
        $push: {
          statusHistory: {
            status,
            note: note?.trim() || `Order status updated to ${status}.`,
            updatedBy: req.user._id,
            updatedAt: new Date(),
          },
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!updatedOrder) {
      return res.status(409).json({
        success: false,
        message: "Order status changed. Please refresh and try again.",
      });
    }

    // Notify customer about the updated order status.
    await createNotification({
      recipient: updatedOrder.customer,
      recipientRole: "customer",
      title: "Order Status Updated",
      message: `Your order ${updatedOrder.orderNumber} is now ${status.replace(/_/g, " ")}.`,
      type: "order",
      link: "/my-orders",
    });

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status} successfully.`,
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Update provider order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order status.",
    });
  }
};