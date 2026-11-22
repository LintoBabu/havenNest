import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { getEnv } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { authRoutes } from "./features/auth/auth.routes.js";
import { userRoutes } from "./features/users/user.routes.js";
import { listingRoutes } from "./features/listings/listing.routes.js";
import { uploadRoutes } from "./features/uploads/upload.routes.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(cors({ origin: getEnv().CLIENT_URL, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/listings", listingRoutes);
  app.use("/api/uploads", uploadRoutes);

  app.use("/api", notFound);
  app.use(errorHandler);

  return app;
}
