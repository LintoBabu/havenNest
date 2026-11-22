import express from "express";
import { uploadImage } from "../utils/cloudinary.js";
import { verifyToken } from "../utils/verifyUser.js";

const router = express.Router();

// Only signed-in users can upload images
router.post("/image", verifyToken, uploadImage, (req, res) => {
  res.status(200).json({ success: true, url: req.file.path });
});

export default router;
