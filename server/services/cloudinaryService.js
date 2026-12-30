import cloudinary from "../config/cloudinary.js";

export const uploadDocument = (fileBuffer, mimeType) => {
  return new Promise((resolve, reject) => {
    const isPDF = mimeType === "application/pdf";

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "apna-tiffin/provider-verification",

        resource_type: isPDF ? "raw" : "image",

        access_mode: "authenticated",

        type: "authenticated",

      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          documentUrl: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
};

export const deleteDocument = async (publicId, resourceType) => {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    type: "authenticated",
  });
};