import { Router, type Request, type Response } from "express";
import { currentUserId, requireAuth } from "../../middleware/requireAuth.js";
import { httpError } from "../../utils/httpError.js";
import { ListingModel } from "../listings/listing.model.js";
import { UserModel } from "../users/user.model.js";

/** Saved (♥) listings of the signed-in user. Mounted at /api/me/saved. */
export const savedRoutes = Router();
savedRoutes.use(requireAuth);

async function savedIds(userId: string) {
  const user = await UserModel.findById(userId).select("+saved").lean();
  if (!user) throw httpError(401, "You are not signed in");
  return user.saved ?? [];
}

// GET /api/me/saved → saved listings, newest save first (listings deleted since are skipped)
savedRoutes.get("/", async (req: Request, res: Response) => {
  const ids = await savedIds(currentUserId(req));
  const listings = await ListingModel.find({ _id: { $in: ids } }).lean();
  const byId = new Map(listings.map((l) => [l._id.toString(), l]));
  res.json([...ids].reverse().flatMap((id) => byId.get(id.toString()) ?? []));
});

// GET /api/me/saved/ids → IDs of saved listings that still exist
savedRoutes.get("/ids", async (req: Request, res: Response) => {
  const ids = await savedIds(currentUserId(req));
  if (!ids.length) {
    res.json([]);
    return;
  }
  const listings = await ListingModel.find({ _id: { $in: ids } }).select("_id").lean();
  const existingIds = new Set(listings.map((listing) => listing._id.toString()));
  res.json(ids.map(String).filter((id) => existingIds.has(id)));
});

// PUT /api/me/saved/:listingId → save (idempotent)
savedRoutes.put("/:listingId", async (req: Request<{ listingId: string }>, res: Response) => {
  const exists = await ListingModel.exists({ _id: req.params.listingId });
  if (!exists) throw httpError(404, "Listing not found");
  await UserModel.updateOne({ _id: currentUserId(req) }, { $addToSet: { saved: exists._id } });
  res.status(204).end();
});

// DELETE /api/me/saved/:listingId → unsave (idempotent)
savedRoutes.delete("/:listingId", async (req: Request<{ listingId: string }>, res: Response) => {
  await UserModel.updateOne({ _id: currentUserId(req) }, { $pull: { saved: req.params.listingId } });
  res.status(204).end();
});
