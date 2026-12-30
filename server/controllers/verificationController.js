import mongoose from "mongoose";

import ProviderProfile from "../models/ProviderProfile.js";
import Verification from "../models/Verification.js";

import {
  uploadDocument,
  deleteDocument,
} from "../services/cloudinaryService.js";

// Allowed document types
const ALLOWED_DOCUMENT_TYPES = [
  "pan_card",
  "voter_id",
  "driving_license",
  "passport",
  "fssai_license",
  "business_address_proof",
];

// Identity documents
const IDENTITY_DOCUMENT_TYPES = [
  "pan_card",
  "voter_id",
  "driving_license",
  "passport",
];

// ======================================================
// UPLOAD VERIFICATION DOCUMENT
// POST /api/verifications/upload-document
// ======================================================

export const uploadVerificationDocument = async (req, res) => {
  let uploadedDocument = null;

  try {
    // 1. Check whether a file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a document to upload.",
      });
    }

    // 2. Get document type
    const { documentType } = req.body;

    if (!documentType) {
      return res.status(400).json({
        success: false,
        message: "Document type is required.",
      });
    }

    // 3. Validate document type
    if (!ALLOWED_DOCUMENT_TYPES.includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document type.",
      });
    }

    // 4. Find provider profile
    const providerProfile = await ProviderProfile.findOne({
      user: req.user._id,
    });

    if (!providerProfile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found. Please create your profile first.",
      });
    }

    // 5. Find existing verification record
    let verification = await Verification.findOne({
      provider: req.user._id,
    });

    // 6. Create verification record if it doesn't exist
    if (!verification) {
      verification = new Verification({
        provider: req.user._id,
        providerProfile: providerProfile._id,
        documents: [],
        status: "draft",
      });
    }

    // 7. Prevent uploads when verification is already pending or approved
    if (
      verification.status === "pending" ||
      verification.status === "approved"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Documents cannot be changed while verification is pending or approved.",
      });
    }

    // 8. Upload document to Cloudinary
    uploadedDocument = await uploadDocument(
      req.file.buffer,
      req.file.mimetype
    );

    if (
      !uploadedDocument ||
      !uploadedDocument.publicId ||
      !uploadedDocument.resourceType
    ) {
      throw new Error("Cloudinary did not return valid upload details.");
    }

    // 9. Check whether this document type already exists
    const existingDocumentIndex = verification.documents.findIndex(
      (document) => document.documentType === documentType
    );

    let oldDocument = null;

    const newDocument = {
      documentType,
      documentUrl: uploadedDocument.documentUrl,
      publicId: uploadedDocument.publicId,
      resourceType: uploadedDocument.resourceType,
      uploadedAt: new Date(),
    };

    // 10. Replace existing document or add a new one
    if (existingDocumentIndex !== -1) {
      oldDocument = verification.documents[existingDocumentIndex];

      verification.documents[existingDocumentIndex] = newDocument;
    } else {
      verification.documents.push(newDocument);
    }

    // 11. Update verification status
    verification.status = "draft";
    verification.rejectionReason = undefined;
    verification.reviewedBy = undefined;
    verification.reviewedAt = undefined;
    verification.submittedAt = undefined;

    // 12. Save verification record
    await verification.save();

    // 13. Delete replaced document from Cloudinary after successful save
    if (oldDocument?.publicId) {
      try {
        await deleteDocument(
          oldDocument.publicId,
          oldDocument.resourceType
        );
      } catch (deleteError) {
        console.error(
          "Old Cloudinary document deletion failed:",
          deleteError
        );
      }
    }

    // 14. Send safe response
    return res.status(200).json({
      success: true,
      message: "Verification document uploaded successfully.",
      data: {
        verificationId: verification._id,
        documentType,
        uploadedAt: newDocument.uploadedAt,
        status: verification.status,
      },
    });
  } catch (error) {
    console.error(
      "Verification document upload error:",
      error
    );

    // Delete newly uploaded document if database saving failed
    if (uploadedDocument?.publicId) {
      try {
        await deleteDocument(
          uploadedDocument.publicId,
          uploadedDocument.resourceType
        );
      } catch (deleteError) {
        console.error(
          "Failed to clean up uploaded Cloudinary document:",
          deleteError
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: "Unable to upload verification document.",
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
      }),
    });
  }
};


// ======================================================
// SUBMIT PROVIDER VERIFICATION
// POST /api/verifications/submit
// ======================================================

export const submitVerification = async (req, res) => {
  try {
    // 1. Find provider profile
    const providerProfile = await ProviderProfile.findOne({
      user: req.user._id,
    });

    if (!providerProfile) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found.",
      });
    }

    // 2. Find verification record
    const verification = await Verification.findOne({
      provider: req.user._id,
    });

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: "Please upload verification documents first.",
      });
    }

    // 3. Check current verification status
    if (verification.status === "pending") {
      return res.status(400).json({
        success: false,
        message: "Your verification is already under review.",
      });
    }

    if (verification.status === "approved") {
      return res.status(400).json({
        success: false,
        message: "Your account is already verified.",
      });
    }

    // 4. Check whether documents exist
    if (
      !verification.documents ||
      verification.documents.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one verification document.",
      });
    }

    // 5. Check whether an identity document exists
    const hasIdentityDocument = verification.documents.some(
      (document) =>
        IDENTITY_DOCUMENT_TYPES.includes(document.documentType)
    );

    if (!hasIdentityDocument) {
      return res.status(400).json({
        success: false,
        message:
          "Please upload at least one identity document, such as PAN card, voter ID, driving license, or passport.",
      });
    }

    // 6. Update verification record
    verification.status = "pending";
    verification.submittedAt = new Date();
    verification.rejectionReason = undefined;

    await verification.save();

    // 7. Update provider profile
    providerProfile.verificationStatus = "pending";
    providerProfile.rejectionReason = undefined;

    // Provider cannot accept orders until approval
    providerProfile.isAcceptingOrders = false;
    providerProfile.isAvailable = false;

    await providerProfile.save();

    // 8. Send response
    return res.status(200).json({
      success: true,
      message:
        "Verification documents submitted successfully. Your application is now under admin review.",
      data: {
        verificationId: verification._id,
        status: verification.status,
        submittedAt: verification.submittedAt,
      },
    });
  } catch (error) {
    console.error("Submit verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit verification.",
      ...(process.env.NODE_ENV !== "production" && {
        error: error.message,
      }),
    });
  }
};