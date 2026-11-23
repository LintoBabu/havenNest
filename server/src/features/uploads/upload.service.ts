import { put } from "@vercel/blob";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import multer from "multer";
import { getEnv, isCloudinaryConfigured } from "../../config/env.js";
import { httpError } from "../../utils/httpError.js";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
const imageExtensions = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);

/** Keeps the file in memory (max 2 MB) and only accepts common image formats. */
export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (imageExtensions.has(file.mimetype)) cb(null, true);
    else cb(httpError(400, "Only JPG, PNG, WebP or AVIF images are allowed"));
  },
});

let configured = false;

/** Uploads an image buffer to Cloudinary and returns its HTTPS URL. */
async function uploadToCloudinary(buffer: Buffer): Promise<string> {
  if (!isCloudinaryConfigured()) {
    throw httpError(503, "Image upload is not configured on this server");
  }
  if (!configured) {
    const env = getEnv();
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: "havennest", resource_type: "image" }, (err, res) =>
        err || !res ? reject(err ?? new Error("Upload failed")) : resolve(res),
      )
      .end(buffer);
  });
  return result.secure_url;
}

export async function storeImage({ buffer, mimetype }: Express.Multer.File): Promise<string> {
  const token = getEnv().BLOB_READ_WRITE_TOKEN;
  if (!token) return uploadToCloudinary(buffer);

  const extension = imageExtensions.get(mimetype);
  const { url } = await put(`havennest/photo.${extension}`, buffer, {
    access: "public",
    addRandomSuffix: true,
    contentType: mimetype,
    token,
  });
  return url;
}
