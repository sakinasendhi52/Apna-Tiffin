import mongoose from "mongoose";
import User from "../models/User.js";

// ========================================
// GET PROVIDER PROFILE
// ========================================
export const getProviderProfile = async (req, res) => {
  try {
    const providerId = req.user.id || req.user._id;

    const provider = await User.findById(providerId).select("-password");

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found"
      });
    }

    if (provider.role !== "provider") {
      return res.status(403).json({
        success: false,
        message: "Only providers can access this profile"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Provider profile fetched successfully",
      provider
    });

  } catch (error) {
    console.error("Get Provider Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ========================================
// UPDATE PROVIDER PROFILE
// ========================================
export const updateProviderProfile = async (req, res) => {
  try {
    const providerId = req.user.id || req.user._id;

    const provider = await User.findById(providerId);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    if (provider.role !== "provider") {
      return res.status(403).json({
        success: false,
        message: "Only providers can update this profile",
      });
    }

    const allowedFields = [
      "name",
      "phone",
      "businessName",
      "businessDescription",
      "profileImage",
      "deliveryAvailable",
      "pickupAvailable",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        provider[field] = req.body[field];
      }
    });

    if (req.body.foodSpecialties !== undefined) {
      if (!Array.isArray(req.body.foodSpecialties)) {
        return res.status(400).json({
          success: false,
          message: "Food specialties must be an array",
        });
      }

      provider.foodSpecialties = req.body.foodSpecialties;
    }

    if (req.body.addresses !== undefined) {
      if (!Array.isArray(req.body.addresses)) {
        return res.status(400).json({
          success: false,
          message: "Addresses must be an array",
        });
      }

      provider.addresses = req.body.addresses;
    }

    await provider.save();

    return res.status(200).json({
      success: true,
      message: "Provider business profile updated successfully",
      provider: provider.toObject(),
    });

  } catch (error) {
    console.error("Update Provider Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// DISCOVER PROVIDERS
// ========================================
export const discoverProviders = async (req, res) => {
  try {
    const { city, locality, pincode, specialty } = req.query;

    // Only show active provider accounts.
    const query = {
      role: "provider",
      accountStatus: "active",
    };

    // Build address filters.
    const addressConditions = {};

    if (city && city.trim()) {
      addressConditions.city = {
        $regex: city.trim(),
        $options: "i",
      };
    }

    if (locality && locality.trim()) {
      addressConditions.locality = {
        $regex: locality.trim(),
        $options: "i",
      };
    }

    if (pincode && pincode.trim()) {
      addressConditions.pincode = pincode.trim();
    }

    // Match all address filters against the same address.
    if (Object.keys(addressConditions).length > 0) {
      query.addresses = {
        $elemMatch: addressConditions,
      };
    }

    // Filter by food specialty.
    if (specialty && specialty.trim()) {
      query.foodSpecialties = {
        $regex: specialty.trim(),
        $options: "i",
      };
    }

    // Fetch providers.
    const providers = await User.find(query)
      .select(
        "name businessName businessDescription profileImage addresses foodSpecialties deliveryAvailable pickupAvailable isEmailVerified isPhoneVerified"
      )
      .sort({ createdAt: -1 })
      .lean();

    // Format provider information.
    const formattedProviders = providers.map((provider) => {
      const matchingAddress = provider.addresses?.find((address) => {
        const cityMatches =
          !city ||
          address.city?.toLowerCase().includes(city.trim().toLowerCase());

        const localityMatches =
          !locality ||
          address.locality
            ?.toLowerCase()
            .includes(locality.trim().toLowerCase());

        const pincodeMatches =
          !pincode || address.pincode === pincode.trim();

        return cityMatches && localityMatches && pincodeMatches;
      });

      return {
        _id: provider._id,

        // Basic information
        name: provider.name,
        businessName: provider.businessName || provider.name,

        // Business profile
        description: provider.businessDescription || "",
        profileImage: provider.profileImage || "",

        // Address
        address:
          matchingAddress ||
          provider.addresses?.find((item) => item.isDefault) ||
          provider.addresses?.[0] ||
          null,

        // Food specialties
        foodSpecialties: provider.foodSpecialties || [],

        // Services
        deliveryAvailable: provider.deliveryAvailable || false,
        pickupAvailable: provider.pickupAvailable || false,

        // Verification
        isEmailVerified: provider.isEmailVerified,
        isPhoneVerified: provider.isPhoneVerified,

        verificationStatus:
          provider.isEmailVerified && provider.isPhoneVerified
            ? "approved"
            : "pending",
      };
    });

    return res.status(200).json({
      success: true,
      message: "Providers fetched successfully",
      count: formattedProviders.length,
      data: formattedProviders,
    });

  } catch (error) {
    console.error("Discover Providers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to discover providers",
    });
  }
};

// ========================================
// GET PUBLIC PROVIDER PROFILE
// ========================================
export const getPublicProviderProfile = async (req, res) => {
  try {
    const { providerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider ID",
      });
    }

    const provider = await User.findOne({
      _id: providerId,
      role: "provider",
      accountStatus: "active",
    })
      .select(
        "name email phone businessName businessDescription profileImage addresses foodSpecialties deliveryAvailable pickupAvailable isEmailVerified isPhoneVerified createdAt"
      )
      .lean();

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found or unavailable",
      });
    }

    const defaultAddress =
      provider.addresses?.find((address) => address.isDefault) ||
      provider.addresses?.[0] ||
      null;

    return res.status(200).json({
      success: true,
      message: "Provider profile fetched successfully",

      data: {
        _id: provider._id,

        // Basic information
        name: provider.name,
        businessName: provider.businessName || provider.name,

        // Contact information
        email: provider.email || "",
        phone: provider.phone || "",

        // Business information
        description: provider.businessDescription || "",
        profileImage: provider.profileImage || "",
        foodSpecialties: provider.foodSpecialties || [],

        // Services
        deliveryAvailable: provider.deliveryAvailable || false,
        pickupAvailable: provider.pickupAvailable || false,

        // Address
        address: defaultAddress,
        addresses: provider.addresses || [],

        // Verification
        isEmailVerified: provider.isEmailVerified,
        isPhoneVerified: provider.isPhoneVerified,

        verificationStatus:
          provider.isEmailVerified && provider.isPhoneVerified
            ? "approved"
            : "pending",

        createdAt: provider.createdAt,
      },
    });

  } catch (error) {
    console.error("Get Public Provider Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load provider profile",
    });
  }
};