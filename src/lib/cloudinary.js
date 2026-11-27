import { v2 as cloudinary } from "cloudinary";

function ensureCloudinaryConfigured() {
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function uploadBufferToCloudinary(
  buffer,
  { folder = "portfolio", resourceType = "auto", publicId } = {}
) {
  ensureCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const options = {
      folder,
      resource_type: resourceType,
      use_filename: true,
      unique_filename: true,
    };

    if (publicId) {
      options.public_id = publicId;
    }

    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      return resolve(result);
    });

    stream.end(buffer);
  });
}

export async function deleteCloudinaryByUrl(fileUrl) {
  if (!fileUrl || !fileUrl.includes("res.cloudinary.com")) return;

  try {
    ensureCloudinaryConfigured();
    const match = fileUrl.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[^.]+)?$/);
    if (!match || !match[1]) return;

    const publicId = match[1];
    const resourceType = fileUrl.includes("/video/upload/")
      ? "video"
      : fileUrl.includes("/raw/upload/")
        ? "raw"
        : "image";

    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (err) {
    console.warn("Cloudinary old asset cleanup skipped:", err?.message || err);
  }
}
