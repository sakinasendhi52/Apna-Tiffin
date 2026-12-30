import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    foodItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FoodItem",
      required: true,
    },

    foodName: {
      type: String,
      required: true,
      trim: true,
    },

    foodImage: {
      type: String,
      default: "",
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    itemTotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const deliveryAddressSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    houseNumber: {
      type: String,
      default: "",
    },

    street: {
      type: String,
      default: "",
    },

    locality: {
      type: String,
      required: true,
    },

    landmark: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      required: true,
    },

    state: {
      type: String,
      required: true,
    },

    pincode: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
    },

    note: {
      type: String,
      default: "",
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    providerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProviderProfile",
      required: true,
    },

    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "An order must contain at least one food item.",
      },
    },

    fulfillmentType: {
      type: String,
      enum: ["delivery", "pickup"],
      required: true,
    },

    deliveryAddress: {
      type: deliveryAddressSchema,
      default: undefined,
    },

    pricing: {
      subtotal: {
        type: Number,
        required: true,
        min: 0,
      },

      deliveryFee: {
        type: Number,
        default: 0,
        min: 0,
      },

      discount: {
        type: Number,
        default: 0,
        min: 0,
      },

      total: {
        type: Number,
        required: true,
        min: 0,
      },
    },

    paymentMethod: {
      type: String,
      enum: ["online", "cash"],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    orderStatus: {
      type: String,
      enum: [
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
      ],
      default: "placed",
      index: true,
    },

    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },

    customerNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    cancellationReason: {
      type: String,
      trim: true,
      default: "",
    },

    estimatedDeliveryAt: {
      type: Date,
      default: null,
    },

    deliveredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Useful indexes for customer and provider order history.
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ provider: 1, createdAt: -1 });

// Prevent accidental model recompilation.
const Order =
  mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;