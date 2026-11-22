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
  const user = await UserModel.findById(req.params.id).select("username displayName email avatar");
  if (!user) throw httpError(404, "User not found");
  res.json(user);
}

export async function getMemberProfile(req: Request<IdParams>, res: Response) {
  const member = await UserModel.findById(req.params.id).select("username displayName avatar createdAt").lean();
  if (!member) throw httpError(404, "Member not found");

  const listings = await ListingModel.find({ owner: member._id }).sort({ createdAt: -1, _id: -1 }).lean();
  res.json({ member, listings });
}

export async function updateUser(req: Request<IdParams, unknown, UpdateUserInput>, res: Response) {
  assertSelf(req, "update");
  const { password, currentPassword, displayName, ...profile } = req.body;
  const user = await UserModel.findById(req.params.id).select(password || profile.email ? "+password" : "");
  if (!user) throw httpError(404, "User not found");

  const previousEmail = user.email;
  const previousPassword = user.password;
  user.set(profile);
  if (displayName !== undefined) user.displayName = displayName || undefined;
  if (password || user.isModified("email")) {
    if (!currentPassword || !(await verifyPassword(previousPassword, currentPassword))) {
      throw httpError(400, "Your current password is incorrect");
    }
    if (password) user.password = await hashPassword(password);
    user.set({ passwordResetHash: undefined, passwordResetExpiresAt: undefined, passwordResetRequestedAt: undefined });
    user.markModified("passwordResetHash");
    user.markModified("passwordResetExpiresAt");
    user.markModified("passwordResetRequestedAt");
    // Only write if the credentials we verified are still current.
    user.$where = { password: previousPassword, email: previousEmail };
  }
  try {
    await user.save();
  } catch (error) {
    if (user.$where && error instanceof Error && error.name === "DocumentNotFoundError") {
      throw httpError(409, "Your sign-in details changed. Sign in again and retry.");
    }
    throw error;
  }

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
