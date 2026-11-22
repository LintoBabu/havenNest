import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { validateBody } from "../../middleware/validate.js";
import { deleteUser, getMemberProfile, getUser, getUserListings, updateUser } from "./user.controller.js";
import { UpdateUserSchema } from "./user.schemas.js";

export const userRoutes = Router();

userRoutes.use(requireAuth);
userRoutes.get("/:id", getUser);
userRoutes.patch("/:id", validateBody(UpdateUserSchema), updateUser);
userRoutes.delete("/:id", deleteUser);
userRoutes.get("/:id/listings", getUserListings);
userRoutes.get("/:id/profile", getMemberProfile);
