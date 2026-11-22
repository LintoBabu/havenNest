import { Router, type RequestHandler } from "express";
import multer from "multer";
import { requireAuth } from "../../middleware/requireAuth.js";
import { httpError } from "../../utils/httpError.js";
import { imageUpload, uploadToCloudinary } from "./upload.service.js";

/** Parses a single `image` field and turns multer errors into friendly 400s. */
const parseImage: RequestHandler = (req, res, next) => {
  imageUpload.single("image")(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      return next(httpError(400, "Image must be 2 MB or smaller"));
    }
    if (err) return next(err);
    if (!req.file) return next(httpError(400, "No image was provided"));
    next();
  });
};

export const uploadRoutes = Router();

// POST /api/uploads  (multipart field "image") → { url }
uploadRoutes.post("/", requireAuth, parseImage, async (req, res) => {
  const url = await uploadToCloudinary(req.file!.buffer);
  res.status(201).json({ url });
});
