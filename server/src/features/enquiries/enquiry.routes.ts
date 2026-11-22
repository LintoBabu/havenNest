import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { currentUserId, requireAuth } from "../../middleware/requireAuth.js";
import { validateBody } from "../../middleware/validate.js";
import { httpError } from "../../utils/httpError.js";
import { ListingModel } from "../listings/listing.model.js";
import { EnquiryModel } from "./enquiry.model.js";

export const CreateEnquirySchema = z.object({
  message: z.string({ error: "Write a message" }).trim().min(10, "Message must be at least 10 characters").max(1000),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{8,16}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

const POPULATE_LISTING = { path: "listing", select: "title images address type price offer discountPrice" };
const POPULATE_USER = "username displayName avatar email";

/** Mounted at /api/enquiries. */
export const enquiryRoutes = Router();
enquiryRoutes.use(requireAuth);

// POST /api/enquiries/:listingId → send an enquiry to the listing's owner
enquiryRoutes.post(
  "/:listingId",
  validateBody(CreateEnquirySchema),
  async (req: Request<{ listingId: string }, unknown, z.infer<typeof CreateEnquirySchema>>, res: Response) => {
    const listing = await ListingModel.findById(req.params.listingId).select("owner");
    if (!listing) throw httpError(404, "Listing not found");
    const from = currentUserId(req);
    if (listing.owner.equals(from)) throw httpError(400, "You can't send an enquiry about your own listing");

    const enquiry = await EnquiryModel.create({ ...req.body, listing: listing._id, from, to: listing.owner });
    res.status(201).json(enquiry);
  },
);

// GET /api/enquiries/received → enquiries about my listings, newest first
enquiryRoutes.get("/received", async (req: Request, res: Response) => {
  const user = currentUserId(req);
  const enquiries = await EnquiryModel.find({ to: user, deletedBy: { $ne: user } })
    .sort({ createdAt: -1 })
    .populate(POPULATE_LISTING)
    .populate("from", POPULATE_USER)
    .lean();
  res.json(enquiries);
});

// GET /api/enquiries/sent → enquiries I sent, newest first
enquiryRoutes.get("/sent", async (req: Request, res: Response) => {
  const user = currentUserId(req);
  const enquiries = await EnquiryModel.find({ from: user, deletedBy: { $ne: user } })
    .sort({ createdAt: -1 })
    .populate(POPULATE_LISTING)
    .populate("to", "username displayName avatar")
    .lean();
  res.json(enquiries);
});

// POST /api/enquiries/:id/read → mark a received enquiry as read
enquiryRoutes.post("/:id/read", async (req: Request<{ id: string }>, res: Response) => {
  const user = currentUserId(req);
  const updated = await EnquiryModel.findOneAndUpdate(
    { _id: req.params.id, to: user, deletedBy: { $ne: user } },
    { $set: { readAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!updated) throw httpError(404, "Enquiry not found");
  res.json(updated);
});

// DELETE /api/enquiries/:id → remove the calling participant's copy
enquiryRoutes.delete("/:id", async (req: Request<{ id: string }>, res: Response) => {
  const user = currentUserId(req);
  const enquiry = await EnquiryModel.findOneAndUpdate(
    { _id: req.params.id, $or: [{ from: user }, { to: user }] },
    { $addToSet: { deletedBy: user } },
    { returnDocument: "after", timestamps: false },
  ).select("from to +deletedBy").lean();
  if (!enquiry) throw httpError(404, "Enquiry not found");

  if (enquiry.deletedBy.length >= 2) {
    await EnquiryModel.deleteOne({ _id: enquiry._id, deletedBy: { $all: [enquiry.from, enquiry.to] } });
  }
  res.status(204).end();
});
