import mongoose from "mongoose";

import Verification from "../models/Verification.js";
import ProviderProfile from "../models/ProviderProfile.js";
import cloudinary from "../config/cloudinary.js";

import User from "../models/User.js";
import Order from "../models/Order.js";
import Subscription from "../models/Subscription.js";
import FoodItem from "../models/FoodItem.js";

// ======================================================
// GET ALL PENDING PROVIDER VERIFICATIONS
// GET /api/admin/verifications/pending
// ======================================================

export const getPendingVerifications = async (req, res) => {
  try {
    // 1. Pagination settings
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    // 2. Find pending verification applications
    const [verifications, totalApplications] = await Promise.all([
      Verification.find({ status: "pending" })
        .populate({
          path: "provider",
          select: "name email phone role",
        })
        .populate({
          path: "providerProfile",
          select:
            "businessName description experience foodSpecialties foodType address deliveryAvailable pickupAvailable serviceRadius",
        })
        .sort({ submittedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Verification.countDocuments({ status: "pending" }),
    ]);

    // 3. Format response safely
    const applications = verifications.map((verification) => ({
      verificationId: verification._id,

      status: verification.status,

      submittedAt: verification.submittedAt,

      provider: verification.provider
        ? {
            id: verification.provider._id,
            name: verification.provider.name,
            email: verification.provider.email,
            phone: verification.provider.phone,
          }
        : null,

      business: verification.providerProfile
        ? {
            businessName: verification.providerProfile.businessName,
            description: verification.providerProfile.description,
            experience: verification.providerProfile.experience,
            foodSpecialties:
              verification.providerProfile.foodSpecialties,
            foodType: verification.providerProfile.foodType,
            address: verification.providerProfile.address,
            deliveryAvailable:
              verification.providerProfile.deliveryAvailable,
            pickupAvailable:
              verification.providerProfile.pickupAvailable,
            serviceRadius:
              verification.providerProfile.serviceRadius,
          }
        : null,

      documents: verification.documents.map((document) => ({
        documentId: document._id,
        documentType: document.documentType,
        uploadedAt: document.uploadedAt,
      })),
    }));

    // 4. Send response
    return res.status(200).json({
      success: true,
      message: "Pending provider applications retrieved successfully.",

      pagination: {
        currentPage: page,
        limit,
        totalApplications,
        totalPages: Math.ceil(totalApplications / limit),
        hasNextPage: page < Math.ceil(totalApplications / limit),
        hasPreviousPage: page > 1,
      },

      data: applications,
    });
  } catch (error) {
    console.error("Get pending verifications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve pending verifications.",
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
      }),
    });
  }
};


// ======================================================
// GET SINGLE PROVIDER VERIFICATION DETAILS
// GET /api/admin/verifications/:verificationId
// ======================================================

export const getVerificationDetails = async (req, res) => {
  try {
    const { verificationId } = req.params;

    // 1. Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(verificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification ID.",
      });
    }

    // 2. Find verification
    const verification = await Verification.findById(verificationId)
      .populate({
        path: "provider",
        select: "name email phone role accountStatus",
      })
      .populate({
        path: "providerProfile",
      })
      .lean();

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: "Verification application not found.",
      });
    }

    // 3. Return details without exposing Cloudinary URLs or public IDs
    const providerProfile = verification.providerProfile;

    return res.status(200).json({
      success: true,
      message: "Verification details retrieved successfully.",

      data: {
        verificationId: verification._id,
        status: verification.status,
        submittedAt: verification.submittedAt,
        rejectionReason: verification.rejectionReason,

        provider: verification.provider
          ? {
              id: verification.provider._id,
              name: verification.provider.name,
              email: verification.provider.email,
              phone: verification.provider.phone,
              accountStatus: verification.provider.accountStatus,
            }
          : null,

        business: providerProfile
          ? {
              businessName: providerProfile.businessName,
              description: providerProfile.description,
              experience: providerProfile.experience,
              foodSpecialties: providerProfile.foodSpecialties,
              foodType: providerProfile.foodType,
              address: providerProfile.address,
              deliveryAvailable: providerProfile.deliveryAvailable,
              pickupAvailable: providerProfile.pickupAvailable,
              serviceRadius: providerProfile.serviceRadius,
            }
          : null,

        documents: verification.documents.map((document) => ({
          documentId: document._id,
          documentType: document.documentType,
          uploadedAt: document.uploadedAt,
        })),
      },
    });
  } catch (error) {
    console.error("Get verification details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve verification details.",
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
      }),
    });
  }
};

// ======================================================
// GET SECURE PROVIDER VERIFICATION DOCUMENT
// GET /api/admin/verifications/:verificationId/documents/:documentId
// ======================================================

export const getVerificationDocument = async (req, res) => {
  try {
    const { verificationId, documentId } = req.params;

    // 1. Validate MongoDB IDs
    if (
      !mongoose.Types.ObjectId.isValid(verificationId) ||
      !mongoose.Types.ObjectId.isValid(documentId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification or document ID.",
      });
    }

    // 2. Find verification record
    const verification = await Verification.findById(verificationId);

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: "Verification application not found.",
      });
    }

    // 3. Find requested document
    const document = verification.documents.id(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Verification document not found.",
      });
    }

    // 4. Check required Cloudinary details
    if (
      !document.publicId ||
      !document.resourceType ||
      !document.documentUrl
    ) {
      return res.status(400).json({
        success: false,
        message: "Document storage information is incomplete.",
      });
    }

    // 5. Extract file format from stored Cloudinary URL
    const documentUrl = new URL(document.documentUrl);
    const pathname = decodeURIComponent(documentUrl.pathname);

    const extensionMatch = pathname.match(/\.([a-zA-Z0-9]+)$/);

    if (!extensionMatch) {
      return res.status(400).json({
        success: false,
        message: "Unable to determine document file format.",
      });
    }

    const format = extensionMatch[1].toLowerCase();

    // 6. Generate temporary signed URL (5 minutes)
    const expiresAt = Math.floor(Date.now() / 1000) + 300;

    const secureUrl = cloudinary.utils.private_download_url(
      document.publicId,
      format,
      {
        resource_type: document.resourceType,
        type: "authenticated",
        expires_at: expiresAt,
        attachment: false,
      }
    );

    // 7. Send temporary URL to admin
    return res.status(200).json({
      success: true,
      message: "Secure document access generated successfully.",
      data: {
        documentType: document.documentType,
        documentUrl: secureUrl,
        expiresAt: new Date(expiresAt * 1000),
        expiresInSeconds: 300,
      },
    });
  } catch (error) {
    console.error("Secure document viewing error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate secure document access.",
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
      }),
    });
  }
};

// ======================================================
// APPROVE PROVIDER VERIFICATION
// POST /api/admin/verifications/:verificationId/approve
// ======================================================

export const approveProviderVerification = async (req, res) => {
  try {
    const { verificationId } = req.params;

    // 1. Validate ID
    if (!mongoose.Types.ObjectId.isValid(verificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification ID.",
      });
    }

    // 2. Find verification
    const verification = await Verification.findById(verificationId);

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: "Verification application not found.",
      });
    }

    // 3. Only pending applications can be approved
    if (verification.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending applications can be approved.",
      });
    }

    // 4. Find provider profile
    const providerProfile = await ProviderProfile.findById(
      verification.providerProfile
    );

    if (!providerProfile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    // 5. Update verification
    verification.status = "approved";
    verification.reviewedBy = req.user._id;
    verification.reviewedAt = new Date();
    verification.rejectionReason = undefined;

    await verification.save();

    // 6. Update provider profile
    providerProfile.verificationStatus = "approved";
    providerProfile.rejectionReason = undefined;

    // Provider must activate availability separately
    providerProfile.isAcceptingOrders = false;
    providerProfile.isAvailable = false;

    await providerProfile.save();

    // 7. Send response
    return res.status(200).json({
      success: true,
      message: "Provider application approved successfully.",
      data: {
        verificationId: verification._id,
        providerId: verification.provider,
        status: verification.status,
        reviewedAt: verification.reviewedAt,
      },
    });
  } catch (error) {
    console.error("Approve provider verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to approve provider application.",
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
      }),
    });
  }
};


// ======================================================
// REJECT PROVIDER VERIFICATION
// POST /api/admin/verifications/:verificationId/reject
// ======================================================

export const rejectProviderVerification = async (req, res) => {
  try {
    const { verificationId } = req.params;
    const { rejectionReason } = req.body;

    // 1. Validate ID
    if (!mongoose.Types.ObjectId.isValid(verificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification ID.",
      });
    }

    // 2. Validate rejection reason
    if (
      typeof rejectionReason !== "string" ||
      rejectionReason.trim().length < 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rejection reason of at least 5 characters.",
      });
    }

    if (rejectionReason.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason cannot exceed 500 characters.",
      });
    }

    // 3. Find verification
    const verification = await Verification.findById(verificationId);

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: "Verification application not found.",
      });
    }

    // 4. Only pending applications can be rejected
    if (verification.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending applications can be rejected.",
      });
    }

    // 5. Find provider profile
    const providerProfile = await ProviderProfile.findById(
      verification.providerProfile
    );

    if (!providerProfile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    // 6. Update verification
    verification.status = "rejected";
    verification.rejectionReason = rejectionReason.trim();
    verification.reviewedBy = req.user._id;
    verification.reviewedAt = new Date();

    await verification.save();

    // 7. Update provider profile
    providerProfile.verificationStatus = "rejected";
    providerProfile.rejectionReason = rejectionReason.trim();

    providerProfile.isAcceptingOrders = false;
    providerProfile.isAvailable = false;

    await providerProfile.save();

    // 8. Send response
    return res.status(200).json({
      success: true,
      message: "Provider application rejected successfully.",
      data: {
        verificationId: verification._id,
        providerId: verification.provider,
        status: verification.status,
        rejectionReason: verification.rejectionReason,
        reviewedAt: verification.reviewedAt,
      },
    });
  } catch (error) {
    console.error("Reject provider verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject provider application.",
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
      }),
    });
  }
};

// ======================================================
// ADMIN DASHBOARD STATISTICS
// GET /api/admin/dashboard
// ======================================================

export const getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalProviders,
      pendingVerifications,
      totalFoodItems,
      totalOrders,
      activeSubscriptions,
      orderRevenue,
      subscriptionRevenue,
      recentOrders,
      recentVerifications,
    ] = await Promise.all([
      // User statistics
      User.countDocuments(),

      User.countDocuments({ role: "customer" }),

      User.countDocuments({ role: "provider" }),

      // Pending provider verifications
      Verification.countDocuments({ status: "pending" }),

      // Food statistics
      FoodItem.countDocuments(),

      // Order statistics
      Order.countDocuments(),

      // Active subscriptions
      Subscription.countDocuments({ status: "active" }),

      // Revenue from successfully paid orders
      Order.aggregate([
        {
          $match: {
            paymentStatus: "paid",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$pricing.total" },
          },
        },
      ]),

      // Amount received from subscriptions
      Subscription.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: "$paidAmount" },
          },
        },
      ]),

      // Latest five orders
      Order.find()
        .populate("customer", "name email")
        .populate("provider", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      // Latest five pending provider applications
      Verification.find({ status: "pending" })
        .populate("provider", "name email phone")
        .populate("providerProfile", "businessName")
        .sort({ submittedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const totalRevenue =
      (orderRevenue[0]?.total || 0) +
      (subscriptionRevenue[0]?.total || 0);

    return res.status(200).json({
      success: true,
      message: "Admin dashboard statistics retrieved successfully.",

      data: {
        statistics: {
          totalUsers,
          totalCustomers,
          totalProviders,
          pendingVerifications,
          totalFoodItems,
          totalOrders,
          activeSubscriptions,
          totalRevenue,
        },

        recentOrders,

        recentVerifications,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve admin dashboard statistics.",
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
      }),
    });
  }
};