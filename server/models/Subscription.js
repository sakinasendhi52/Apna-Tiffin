import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    providerProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProviderProfile",
      required: true,
    },

    subscriptionPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubscriptionPlan",
      required: true,
    },

    planSnapshot: {
      name: { type: String, required: true },
      planType: { type: String, required: true },
      mealType: { type: String, required: true },
      foodType: { type: String, required: true },
      price: { type: Number, required: true, min: 0 },
      durationDays: { type: Number, required: true, min: 1 },
      mealsPerWeek: { type: Number, default: 0 },
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    fulfillmentMethod: {
      type: String,
      enum: ["delivery", "pickup"],
      required: true,
    },

    deliveryAddress: {
      fullName: String,
      phone: String,
      addressLine: String,
      landmark: String,
      city: String,
      state: String,
      pincode: String,
    },

    selectedDays: [
      {
        type: String,
        enum: [
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "friday",
          "saturday",
          "sunday",
        ],
      },
    ],

    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "active",
        "paused",
        "cancelled",
        "completed",
        "rejected",
      ],
      default: "pending",
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "paid",
        "partially_paid",
        "failed",
        "refunded",
      ],
      default: "pending",
    },

    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    pauseStartDate: {
      type: Date,
      default: null,
    },

    pauseEndDate: {
      type: Date,
      default: null,
    },

    pauseHistory: [
      {
        startDate: {
          type: Date,
          required: true,
        },
        endDate: {
          type: Date,
          default: null,
        },
        resumedAt: {
          type: Date,
          default: null,
        },
        reason: {
          type: String,
          trim: true,
          default: "",
        },
      },
    ],

    skippedMeals: [
      {
        date: {
          type: Date,
          required: true,
        },
        mealType: {
          type: String,
          enum: [
            "breakfast",
            "lunch",
            "dinner",
            "snacks",
            "all_meals",
          ],
          required: true,
        },
        reason: {
          type: String,
          trim: true,
          default: "",
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Individual scheduled subscription meal deliveries.
    deliveryRecords: [
      {
        deliveryDate: {
          type: Date,
          required: true,
        },

        mealType: {
          type: String,
          enum: [
            "breakfast",
            "lunch",
            "dinner",
            "snacks",
            "all_meals",
          ],
          required: true,
        },

        status: {
          type: String,
          enum: [
            "pending",
            "preparing",
            "out_for_delivery",
            "delivered",
            "ready_for_pickup",
            "picked_up",
            "skipped",
            "missed",
          ],
          default: "pending",
        },

        note: {
          type: String,
          trim: true,
          default: "",
        },

        statusHistory: [
          {
            status: {
              type: String,
              enum: [
                "pending",
                "preparing",
                "out_for_delivery",
                "delivered",
                "ready_for_pickup",
                "picked_up",
                "skipped",
                "missed",
              ],
              required: true,
            },

            note: {
              type: String,
              trim: true,
              default: "",
            },

            updatedAt: {
              type: Date,
              default: Date.now,
            },

            updatedBy: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "User",
              default: null,
            },
          },
        ],

        deliveredAt: {
          type: Date,
          default: null,
        },
      },
    ],

    cancelledAt: {
      type: Date,
      default: null,
    },

    cancellationReason: {
      type: String,
      trim: true,
      default: "",
    },

    specialInstructions: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

subscriptionSchema.index({ customer: 1, status: 1 });
subscriptionSchema.index({ providerProfile: 1, status: 1 });
subscriptionSchema.index({ subscriptionPlan: 1 });
subscriptionSchema.index({ startDate: 1, endDate: 1 });

const Subscription = mongoose.model(
  "Subscription",
  subscriptionSchema
);

export default Subscription;