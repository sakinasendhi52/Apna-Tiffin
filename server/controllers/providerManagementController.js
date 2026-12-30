import ProviderProfile from "../models/ProviderProfile.js";

// ======================================================
// UPDATE PROVIDER BUSINESS PROFILE
// PATCH /api/providers/profile
// ======================================================

export const updateProviderProfile = async (req, res) => {
  try {
    const providerId = req.user._id;

    const profile = await ProviderProfile.findOne({
      user: providerId,
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const {
      businessName,
      description,
      experience,
      foodSpecialties,
      foodType,
      address,
      deliveryAvailable,
      pickupAvailable,
      serviceRadius,
    } = req.body;

    // Update business name
    if (businessName !== undefined) {
      if (
        typeof businessName !== "string" ||
        businessName.trim().length < 2
      ) {
        return res.status(400).json({
          success: false,
          message: "Business name must contain at least 2 characters.",
        });
      }

      profile.businessName = businessName.trim();
    }

    // Update description
    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Description must be text.",
        });
      }

      profile.description = description.trim();
    }

    // Update experience
    if (experience !== undefined) {
      const parsedExperience = Number(experience);

      if (
        !Number.isInteger(parsedExperience) ||
        parsedExperience < 0 ||
        parsedExperience > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Experience must be between 0 and 100 years.",
        });
      }

      profile.experience = parsedExperience;
    }

    // Update food specialties
    if (foodSpecialties !== undefined) {
      if (
        !Array.isArray(foodSpecialties) ||
        foodSpecialties.some(
          (item) => typeof item !== "string" || !item.trim()
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Food specialties must be an array of text values.",
        });
      }

      profile.foodSpecialties = [
        ...new Set(
          foodSpecialties.map((item) => item.trim())
        ),
      ];
    }

    // Update food type
    if (foodType !== undefined) {
      const allowedFoodTypes = [
        "veg",
        "non_veg",
        "vegan",
        "jain",
      ];

      if (!allowedFoodTypes.includes(foodType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid food type.",
        });
      }

      profile.foodType = foodType;
    }

    // Update address fields individually
    if (address !== undefined) {
      if (
        !address ||
        typeof address !== "object" ||
        Array.isArray(address)
      ) {
        return res.status(400).json({
          success: false,
          message: "Address must be an object.",
        });
      }

      const allowedAddressFields = [
        "street",
        "locality",
        "city",
        "state",
        "pincode",
      ];

      for (const field of Object.keys(address)) {
        if (!allowedAddressFields.includes(field)) {
          return res.status(400).json({
            success: false,
            message: `Address field '${field}' cannot be updated.`,
          });
        }

        if (
          typeof address[field] !== "string" ||
          !address[field].trim()
        ) {
          return res.status(400).json({
            success: false,
            message: `Invalid address value for ${field}.`,
          });
        }

        profile.address[field] = address[field].trim();
      }
    }

    // Update delivery availability
    if (deliveryAvailable !== undefined) {
      if (typeof deliveryAvailable !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "deliveryAvailable must be true or false.",
        });
      }

      profile.deliveryAvailable = deliveryAvailable;
    }

    // Update pickup availability
    if (pickupAvailable !== undefined) {
      if (typeof pickupAvailable !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "pickupAvailable must be true or false.",
        });
      }

      profile.pickupAvailable = pickupAvailable;
    }

    // At least one fulfillment option must remain available
    if (
      !profile.deliveryAvailable &&
      !profile.pickupAvailable
    ) {
      return res.status(400).json({
        success: false,
        message: "Enable delivery, pickup, or both.",
      });
    }

    // Update service radius
    if (serviceRadius !== undefined) {
      const parsedRadius = Number(serviceRadius);

      if (
        !Number.isFinite(parsedRadius) ||
        parsedRadius <= 0 ||
        parsedRadius > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Service radius must be greater than 0 and at most 100 km.",
        });
      }

      profile.serviceRadius = parsedRadius;
    }

    await profile.save();

    return res.status(200).json({
      success: true,
      message: "Provider profile updated successfully.",
      data: {
        businessName: profile.businessName,
        description: profile.description,
        experience: profile.experience,
        foodSpecialties: profile.foodSpecialties,
        foodType: profile.foodType,
        address: profile.address,
        deliveryAvailable: profile.deliveryAvailable,
        pickupAvailable: profile.pickupAvailable,
        serviceRadius: profile.serviceRadius,
      },
    });
  } catch (error) {
    console.error("Update provider profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update provider profile.",
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
      }),
    });
  }
};

// ======================================================
// UPDATE PROVIDER KITCHEN AVAILABILITY
// PATCH /api/providers/availability
// ======================================================

export const updateKitchenAvailability = async (req, res) => {
  try {
    const providerId = req.user._id;

    const {
      isAvailable,
      isAcceptingOrders,
    } = req.body;

    // Validate request
    if (
      typeof isAvailable !== "boolean" ||
      typeof isAcceptingOrders !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "isAvailable and isAcceptingOrders must be true or false.",
      });
    }

    const profile = await ProviderProfile.findOne({
      user: providerId,
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    // Only approved providers can activate their kitchen
    if (
      profile.verificationStatus !== "approved" &&
      (isAvailable || isAcceptingOrders)
    ) {
      return res.status(403).json({
        success: false,
        message: "Your provider account must be approved before activating your kitchen.",
      });
    }

    // Cannot accept orders when kitchen is unavailable
    if (isAcceptingOrders && !isAvailable) {
      return res.status(400).json({
        success: false,
        message: "Activate your kitchen before accepting orders.",
      });
    }

    // Update kitchen status
    profile.isAvailable = isAvailable;
    profile.isAcceptingOrders = isAvailable
      ? isAcceptingOrders
      : false;

    await profile.save();

    return res.status(200).json({
      success: true,
      message: "Kitchen availability updated successfully.",
      data: {
        verificationStatus: profile.verificationStatus,
        isAvailable: profile.isAvailable,
        isAcceptingOrders: profile.isAcceptingOrders,
      },
    });
  } catch (error) {
    console.error("Update kitchen availability error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update kitchen availability.",
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
      }),
    });
  }
};

// ======================================================
// GET PROVIDER BUSINESS PROFILE
// GET /api/providers/profile
// ======================================================

export const getProviderProfile = async (req, res) => {
  try {
    const profile = await ProviderProfile.findOne({
      user: req.user._id,
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        businessName: profile.businessName,
        description: profile.description,
        experience: profile.experience,
        foodSpecialties: profile.foodSpecialties,
        foodType: profile.foodType,
        address: profile.address,
        deliveryAvailable: profile.deliveryAvailable,
        pickupAvailable: profile.pickupAvailable,
        serviceRadius: profile.serviceRadius,
        verificationStatus: profile.verificationStatus,
        isAvailable: profile.isAvailable,
        isAcceptingOrders: profile.isAcceptingOrders,
      },
    });
  } catch (error) {
    console.error("Get provider profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch provider profile.",
    });
  }
};