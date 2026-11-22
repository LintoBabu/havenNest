import Listing from "../models/listing_model.js";
import { errorHandler } from "../utils/error.js";

// Fields a user is allowed to set on a listing. Anything else in the body (like userRef) is ignored.
const EDITABLE_FIELDS = [
  "name",
  "description",
  "address",
  "regularPrice",
  "discountPrice",
  "bathrooms",
  "bedrooms",
  "furnished",
  "parking",
  "type",
  "offer",
  "imageUrls",
];

const pickEditable = (body) =>
  Object.fromEntries(EDITABLE_FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const findOwnListing = async (req) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw errorHandler(404, "Listing not found");
  if (listing.userRef !== req.user.id) throw errorHandler(403, "You can only change your own listings");
  return listing;
};

export const createListing = async (req, res, next) => {
  try {
    // The owner always comes from the signed-in user, never from the request body
    const listing = await Listing.create({ ...pickEditable(req.body), userRef: req.user.id });
    res.status(201).json(listing);
  } catch (error) {
    next(error);
  }
};

export const updateListing = async (req, res, next) => {
  try {
    const listing = await findOwnListing(req);
    listing.set(pickEditable(req.body));
    await listing.save(); // save() runs all schema validation, including the discount check
    res.status(200).json(listing);
  } catch (error) {
    next(error);
  }
};

export const deleteListing = async (req, res, next) => {
  try {
    const listing = await findOwnListing(req);
    await listing.deleteOne();
    res.status(200).json({ success: true, message: "Listing deleted" });
  } catch (error) {
    next(error);
  }
};

export const getListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return next(errorHandler(404, "Listing not found"));
    res.status(200).json(listing);
  } catch (error) {
    next(error);
  }
};

const SORT_FIELDS = ["createdAt", "regularPrice"];
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const boolFilter = (value) => (value === "true" ? true : undefined);

/**
 * GET /api/listing/get?searchTerm=&type=all|rent|sale&offer=true&furnished=true&parking=true
 *                      &sort=createdAt|regularPrice&order=desc|asc&limit=9&startIndex=0
 */
export const getListings = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 9, 1), 50);
    const startIndex = Math.max(parseInt(req.query.startIndex, 10) || 0, 0);

    const filter = {};
    const searchTerm = (req.query.searchTerm || "").trim().slice(0, 100);
    if (searchTerm) {
      const re = new RegExp(escapeRegex(searchTerm), "i");
      filter.$or = [{ name: re }, { description: re }, { address: re }];
    }
    if (["rent", "sale"].includes(req.query.type)) filter.type = req.query.type;
    for (const key of ["offer", "furnished", "parking"]) {
      if (boolFilter(req.query[key])) filter[key] = true;
    }

    const sortField = SORT_FIELDS.includes(req.query.sort) ? req.query.sort : "createdAt";
    const order = req.query.order === "asc" ? 1 : -1;

    const listings = await Listing.find(filter)
      .sort({ [sortField]: order, _id: order })
      .skip(startIndex)
      .limit(limit);

    res.status(200).json(listings);
  } catch (error) {
    next(error);
  }
};
