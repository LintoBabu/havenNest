import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import { errorHandler } from "./error.js";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

let uploader = null;

const isConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

/** Builds the multer + Cloudinary uploader on first use, after env vars are loaded. */
const getUploader = () => {
  if (!uploader) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    uploader = multer({
      storage: new CloudinaryStorage({
        cloudinary,
        params: { folder: "mern_uploads", allowed_formats: ["jpg", "jpeg", "png", "webp"] },
      }),
      limits: { fileSize: MAX_FILE_SIZE },
      fileFilter: (req, file, cb) =>
        file.mimetype.startsWith("image/")
          ? cb(null, true)
          : cb(errorHandler(400, "Only image files are allowed")),
    });
  }
  return uploader;
};

/** Express middleware that uploads a single `image` field. */
export const uploadImage = (req, res, next) => {
  if (!isConfigured()) {
    return next(errorHandler(503, "Image upload is not configured on this server"));
  }
  getUploader().single("image")(req, res, (err) => {
    if (err?.code === "LIMIT_FILE_SIZE") return next(errorHandler(400, "Image must be 2 MB or smaller"));
    if (err) return next(err.statusCode ? err : errorHandler(400, err.message));
    if (!req.file) return next(errorHandler(400, "No image was provided"));
    next();
  });
};
