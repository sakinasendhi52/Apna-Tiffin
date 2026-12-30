import mongoose from "mongoose";
import Verification from "../models/Verification.js";
import ProviderProfile from "../models/ProviderProfile.js";

const getPopulatedVerification = (query) =>
  query
    .populate("provider", "name email phone")
    .populate("providerProfile");

export const getPendingVerifications = async (req, res) => {
  try {
    const verifications = await getPopulatedVerification(
      Verification.find({ status: "pending" }).sort({ submittedAt: 1 })
    ).lean();

    return res.status(200).json({
      success: true,
      data: verifications,
    });
  } catch (error) {
    console.error("Get pending verifications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch pending verifications.",
    });
  }
};

export const getVerificationDetails = async (req, res) => {
  try {
    const { verificationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(verificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification ID.",
      });
    }

    const verification = await getPopulatedVerification(
      Verification.findById(verificationId)
    ).lean();

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: "Verification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: verification,
    });
  } catch (error) {
    console.error("Get verification details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch verification details.",
    });
  }
};

export const getVerificationDocument = async (req, res) => {
  try {
    const { verificationId, documentId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(verificationId) ||
      !mongoose.Types.ObjectId.isValid(documentId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification or document ID.",
      });
    }

    const verification = await Verification.findById(verificationId);

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: "Verification not found.",
      });
    }

    const document = verification.documents.id(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    const documentUrl = document.documentUrl;

    // Only allow documents hosted on Cloudinary.
    let parsedUrl;

    try {
      parsedUrl = new URL(documentUrl);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid document URL.",
      });
    }

    if (
      parsedUrl.protocol !== "https:" ||
      parsedUrl.hostname !== "res.cloudinary.com"
    ) {
      return res.status(400).json({
        success: false,
        message: "Unsupported document storage location.",
      });
    }

    const response = await fetch(documentUrl);

    if (!response.ok) {
      return res.status(502).json({
        success: false,
        message: "Unable to retrieve the uploaded document.",
      });
    }

    const contentType =
      response.headers.get("content-type") ||
      (document.resourceType === "raw"
        ? "application/octet-stream"
        : "image/jpeg");

    res.setHeader("Content-Type", contentType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="verification-document"`
    );
    res.setHeader("Cache-Control", "private, no-store");

    const buffer = Buffer.from(await response.arrayBuffer());

    return res.status(200).send(buffer);
  } catch (error) {
    console.error("Get verification document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to open verification document.",
    });
  }
};

export const approveVerification = async (req, res) => {
  try {
    const { verificationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(verificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification ID.",
      });
    }

    const verification = await Verification.findById(verificationId);

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: "Verification not found.",
      });
    }

    if (verification.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This verification has already been reviewed.",
      });
    }

    const providerProfile = await ProviderProfile.findById(
      verification.providerProfile
    );

    if (!providerProfile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    verification.status = "approved";
    verification.reviewedBy = req.user._id;
    verification.reviewedAt = new Date();
    verification.rejectionReason = "";

    providerProfile.verificationStatus = "approved";
    providerProfile.rejectionReason = "";

    await Promise.all([
      verification.save(),
      providerProfile.save(),
    ]);

    return res.status(200).json({
      success: true,
      message: "Provider verification approved successfully.",
    });
  } catch (error) {
    console.error("Approve verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to approve verification.",
    });
  }
};

export const rejectVerification = async (req, res) => {
  try {
    const { verificationId } = req.params;
    const { reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(verificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification ID.",
      });
    }

    if (!reason || reason.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rejection reason of at least 5 characters.",
      });
    }

    const verification = await Verification.findById(verificationId);

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: "Verification not found.",
      });
    }

    if (verification.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This verification has already been reviewed.",
      });
    }

    const providerProfile = await ProviderProfile.findById(
      verification.providerProfile
    );

    if (!providerProfile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    const rejectionReason = reason.trim();

    verification.status = "rejected";
    verification.rejectionReason = rejectionReason;
    verification.reviewedBy = req.user._id;
    verification.reviewedAt = new Date();

    providerProfile.verificationStatus = "rejected";
    providerProfile.rejectionReason = rejectionReason;

    await Promise.all([
      verification.save(),
      providerProfile.save(),
    ]);

    return res.status(200).json({
      success: true,
      message: "Provider verification rejected.",
    });
  } catch (error) {
    console.error("Reject verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reject verification.",
    });
  }
};