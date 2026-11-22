import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { validateBody } from "../../middleware/validate.js";
import {
  createListing,
  deleteListing,
  getListing,
  searchListings,
  updateListing,
} from "./listing.controller.js";
import { CreateListingSchema, UpdateListingSchema } from "./listing.schemas.js";

export const listingRoutes = Router();

listingRoutes.get("/", searchListings);
listingRoutes.get("/:id", getListing);
listingRoutes.post("/", requireAuth, validateBody(CreateListingSchema), createListing);
listingRoutes.patch("/:id", requireAuth, validateBody(UpdateListingSchema), updateListing);
listingRoutes.delete("/:id", requireAuth, deleteListing);
