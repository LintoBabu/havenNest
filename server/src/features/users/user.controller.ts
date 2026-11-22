import type { Request, Response } from "express";
import { hashPassword, verifyPassword } from "../../utils/password.js";
import { currentUserId } from "../../middleware/requireAuth.js";
import { httpError } from "../../utils/httpError.js";
import { endSession } from "../auth/auth.session.js";
import { EnquiryModel } from "../enquiries/enquiry.model.js";
import { ListingModel } from "../listings/listing.model.js";
import { toPublicUser, UserModel } from "./user.model.js";
import type { UpdateUserInput } from "./user.schemas.js";

type IdParams = { id: string };

const assertSelf = (req: Request<IdParams>, action: string) => {
  if (currentUserId(req) !== req.params.id) throw httpError(403, `You can only ${action} your own account`);
};

/** Public contact details of a user (e.g. a landlord). */
export async function getUser(req: Request<IdParams>, res: Response) {
  const user = await UserModel.findById(req.params.id).select("username email avatar");
  if (!user) throw httpError(404, "User not found");
  res.json(user);
}

export async function updateUser(req: Request<IdParams, unknown, UpdateUserInput>, res: Response) {
  assertSelf(req, "update");
  const { password, currentPassword, ...profile } = req.body;
  const user = await UserModel.findById(req.params.id).select(password ? "+password" : "");
  if (!user) throw httpError(404, "User not found");

  if (password) {
    if (!(await verifyPassword(user.password, currentPassword ?? ""))) {
      throw httpError(400, "Your current password is incorrect");
    }
    user.password = await hashPassword(password);
  }
  user.set(profile);
  await user.save();

  res.json(toPublicUser(user));
}

export async function deleteUser(req: Request<IdParams>, res: Response) {
  assertSelf(req, "delete");
  const listingIds = await ListingModel.find({ owner: req.params.id }).distinct("_id");
  await EnquiryModel.deleteMany({ $or: [{ from: req.params.id }, { to: req.params.id }, { listing: { $in: listingIds } }] });
  await ListingModel.deleteMany({ owner: req.params.id });
  await UserModel.findByIdAndDelete(req.params.id);
  endSession(res);
  res.json({ success: true, message: "Account deleted" });
}

export async function getUserListings(req: Request<IdParams>, res: Response) {
  assertSelf(req, "view the listings of");
  const listings = await ListingModel.find({ owner: req.params.id }).sort({ createdAt: -1 });
  res.json(listings);
}
