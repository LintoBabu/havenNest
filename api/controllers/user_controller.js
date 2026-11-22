import bcryptjs from "bcryptjs";
import User from "../models/user_model.js";
import Listing from "../models/listing_model.js";
import { errorHandler } from "../utils/error.js";
import { cookieOptions } from "../utils/auth.js";

const withoutPassword = (user) => {
  const { password, ...rest } = user.toObject(); // eslint-disable-line no-unused-vars
  return rest;
};

export const updateUser = async (req, res, next) => {
  if (req.user.id !== req.params.id) {
    return next(errorHandler(403, "You can only update your own account"));
  }
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(errorHandler(404, "User not found"));

    const { username, email, avatar, password } = req.body;
    if (username) user.username = username;
    if (email) user.email = email;
    if (avatar) user.avatar = avatar;
    if (password) {
      if (password.length < 6) {
        return next(errorHandler(400, "Password must be at least 6 characters"));
      }
      user.password = await bcryptjs.hash(password, 10);
    }

    await user.save();
    res.status(200).json(withoutPassword(user));
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  if (req.user.id !== req.params.id) {
    return next(errorHandler(403, "You can only delete your own account"));
  }
  try {
    await Listing.deleteMany({ userRef: req.params.id });
    await User.findByIdAndDelete(req.params.id);
    const { maxAge, ...options } = cookieOptions(); // eslint-disable-line no-unused-vars
    res.clearCookie("access_token", options);
    res.status(200).json({ success: true, message: "Account deleted" });
  } catch (error) {
    next(error);
  }
};

export const getUserListings = async (req, res, next) => {
  if (req.user.id !== req.params.id) {
    return next(errorHandler(403, "You can only view your own listings"));
  }
  try {
    const listings = await Listing.find({ userRef: req.params.id }).sort({ createdAt: -1 });
    res.status(200).json(listings);
  } catch (error) {
    next(error);
  }
};

/** Public contact info for a listing's owner (signed-in users only). */
export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("username email avatar");
    if (!user) return next(errorHandler(404, "User not found"));
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};
