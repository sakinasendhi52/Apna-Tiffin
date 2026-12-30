import cloudinary from "../config/cloudinary.js";

export const uploadFoodImage = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
      return reject(new Error("Invalid image file buffer."));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "apna-tiffin/food-items",
        resource_type: "image",
        transformation: [
          { width: 1200, height: 1200, crop: "limit" },
          { quality: "auto" },
          { fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          return reject(error);
        }

        if (!result || !result.secure_url || !result.public_id) {
          return reject(
            new Error("Cloudinary did not return valid image details.")
          );
        }

        resolve({
          image: result.secure_url,
          imagePublicId: result.public_id,
        });
      }
    );

    uploadStream.on("error", (error) => {
      console.error("Cloudinary stream error:", error);
      reject(error);
    });

    uploadStream.end(fileBuffer);
  });
};

export const deleteFoodImage = async (publicId) => {
  if (!publicId) return;

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
  });
};