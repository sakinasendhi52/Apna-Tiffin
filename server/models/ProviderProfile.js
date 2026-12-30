import mongoose from "mongoose";

const providerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    businessName: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    experience: {
      type: Number,
      min: 0,
      default: 0,
    },

    foodSpecialties: [
      {
        type: String,
        trim: true,
      },
    ],

    foodType: {
      type: [String],
      enum: ["veg", "non_veg", "vegan", "jain"],
      default: ["veg"],
    },

    address: {
      street: {
        type: String,
        trim: true,
      },

      locality: {
        type: String,
        trim: true,
      },

      city: {
        type: String,
        trim: true,
      },

      state: {
        type: String,
        trim: true,
      },

      pincode: {
        type: String,
        trim: true,
      },

      coordinates: {
        type: {
          type: String,
          enum: ["Point"],
        },

        coordinates: {
          type: [Number],
        },
      },
    },

    serviceRadius: {
      type: Number,
      default: 5,
      min: 1,
    },

    deliveryAvailable: {
      type: Boolean,
      default: true,
    },

    pickupAvailable: {
      type: Boolean,
      default: true,
    },

    profileImage: {
      type: String,
      default: "",
    },

    verificationStatus: {
      type: String,
      enum: ["not_submitted", "pending", "approved", "rejected"],
      default: "not_submitted",
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    isAcceptingOrders: {
      type: Boolean,
      default: false,
    },

    isAvailable: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

providerProfileSchema.index({
  "address.coordinates": "2dsphere",
});

const ProviderProfile = mongoose.model(
  "ProviderProfile",
  providerProfileSchema
);

export default ProviderProfile;