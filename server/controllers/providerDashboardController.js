import ProviderProfile from "../models/ProviderProfile.js";
import Verification from "../models/Verification.js";
import User from "../models/User.js";

// ==========================================
// GET PROVIDER DASHBOARD
// GET /api/providers/dashboard
// ==========================================

export const getProviderDashboard = async (req, res) => {
  try {
    const providerId = req.user._id;

    // Find provider profile
    const profile = await ProviderProfile.findOne({
      user: providerId,
    }).lean();

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    // Find verification details
    const verification = await Verification.findOne({
      provider: providerId,
    })
      .select("status rejectionReason submittedAt reviewedAt")
      .lean();

    // Find user details
    const user = await User.findById(providerId)
      .select("name email phone accountStatus")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Provider dashboard retrieved successfully.",

      data: {
        provider: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          accountStatus: user.accountStatus,
        },

        business: {
          businessName: profile.businessName,
          description: profile.description,
          experience: profile.experience,
          foodSpecialties: profile.foodSpecialties,
          foodType: profile.foodType,
          address: profile.address,
        },

        verification: {
          status: profile.verificationStatus,
          applicationStatus: verification?.status || "not_submitted",
          rejectionReason:
            verification?.rejectionReason ||
            profile.rejectionReason ||
            null,
          submittedAt: verification?.submittedAt || null,
          reviewedAt: verification?.reviewedAt || null,
        },

        kitchen: {
          isAcceptingOrders: profile.isAcceptingOrders,
          isAvailable: profile.isAvailable,
          deliveryAvailable: profile.deliveryAvailable,
          pickupAvailable: profile.pickupAvailable,
          serviceRadius: profile.serviceRadius,
        },
      },
    });
  } catch (error) {
    console.error("Provider dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve provider dashboard.",
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
      }),
    });
  }
};