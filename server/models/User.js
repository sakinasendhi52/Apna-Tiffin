import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Address schema
const addressSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      match: [/^\+?[1-9]\d{7,14}$/, "Please enter a valid phone number"],
    },

    houseNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    street: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    locality: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    landmark: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    state: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
      match: [/^[1-9][0-9]{5}$/, "Please enter a valid 6-digit PIN code"],
    },

    addressType: {
      type: String,
      enum: ["home", "work", "other"],
      default: "home",
    },

    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);


// User schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      unique: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },

    phone: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
      match: [/^\+?[1-9]\d{7,14}$/, "Please enter a valid mobile number"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },

    role: {
      type: String,
      enum: ["customer", "provider", "admin"],
      default: "customer",
      required: true,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    isPhoneVerified: {
      type: Boolean,
      default: false,
    },

    accountStatus: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },

    // Multiple saved addresses
    addresses: {
      type: [addressSchema],
      default: [],
    },

    // Provider business profile
    businessName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    businessDescription: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    profileImage: {
      type: String,
      default: "",
    },

    foodSpecialties: {
      type: [String],
      default: [],
    },

    deliveryAvailable: {
      type: Boolean,
      default: false,
    },

    pickupAvailable: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);


// Require at least one contact method
userSchema.pre("validate", function () {
  if (!this.email && !this.phone) {
    this.invalidate(
      "email",
      "Please provide an email address or mobile number"
    );
  }
});


// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});


// Compare entered password with stored password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};


// Create User model
const User = mongoose.model("User", userSchema);

export default User;