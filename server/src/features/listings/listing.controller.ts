import type { Request, Response } from "express";
import mongoose, { type QueryFilter, type SortOrder } from "mongoose";
import { currentUserId } from "../../middleware/requireAuth.js";
import { httpError } from "../../utils/httpError.js";
import { EnquiryModel } from "../enquiries/enquiry.model.js";
import { applyTypeRules, ListingModel, type Listing } from "./listing.model.js";
import {
  SearchListingsSchema,
  type CreateListingInput,
  type SearchListingsQuery,
  type UpdateListingInput,
} from "./listing.schemas.js";

type IdParams = { id: string };

async function findOwnListing(req: Request<IdParams>) {
  const listing = await ListingModel.findById(req.params.id);
  if (!listing) throw httpError(404, "Listing not found");
  if (!listing.owner.equals(currentUserId(req))) throw httpError(403, "You can only change your own listings");
  return listing;
}

export async function createListing(req: Request<unknown, unknown, CreateListingInput>, res: Response) {
  const listing = new ListingModel({ ...req.body, owner: currentUserId(req) });
  applyTypeRules(listing);
  await listing.save();
  res.status(201).json(listing);
}

export async function getListing(req: Request<IdParams>, res: Response) {
  const listing = await ListingModel.findById(req.params.id);
  if (!listing) throw httpError(404, "Listing not found");
  res.json(listing);
}

export async function updateListing(req: Request<IdParams, unknown, UpdateListingInput>, res: Response) {
  const listing = await findOwnListing(req);
  listing.set(req.body);
  applyTypeRules(listing);
  if (!listing.offer) listing.discountPrice = 0;
  if (listing.offer && listing.discountPrice >= listing.price) {
    throw httpError(400, "Discount price must be lower than the regular price");
  }
  try {
    await listing.save();
  } catch (error) {
    if (error instanceof mongoose.Error.VersionError) {
      throw httpError(409, "This listing changed while you were editing. Reload it and try again.");
    }
    throw error;
  }
  res.json(listing);
}

export async function deleteListing(req: Request<IdParams>, res: Response) {
  const listing = await findOwnListing(req);
  await Promise.all([listing.deleteOne(), EnquiryModel.deleteMany({ listing: listing._id })]);
  res.json({ success: true, message: "Listing deleted" });
}

const SORTS: Record<SearchListingsQuery["sort"], Record<string, SortOrder>> = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 },
};

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * GET /api/listings?q=&type=all|rent|sale&offer=true&furnished=true&parking=true
 *                  &propertyType=apartment|house|villa|studio&tenants=family|bachelors|company
 *                  &sort=newest|oldest|price_asc|price_desc&page=1&limit=12
 * Responds with { listings, page, hasMore }.
 */
export async function searchListings(req: Request, res: Response) {
  const query = SearchListingsSchema.parse(req.query);

  const filter: QueryFilter<Listing> = {};
  if (query.q) {
    const pattern = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: pattern }, { description: pattern }, { address: pattern }];
  }
  if (query.type !== "all") filter.type = query.type;
  if (query.offer) filter.offer = true;
  if (query.furnished) filter.furnished = true;
  if (query.parking) filter.parking = true;
  if (query.propertyType !== "all") filter.propertyType = query.propertyType;
  if (query.tenants && query.tenants !== "any") {
    filter.type = "rent";
    filter.preferredTenants = { $in: [query.tenants, "any"] };
  }

  // Fetch one extra to know whether another page exists
  const results = await ListingModel.find(filter)
    .sort(SORTS[query.sort])
    .skip((query.page - 1) * query.limit)
    .limit(query.limit + 1)
    .lean(); // plain objects: much faster than full documents for read-only lists

  res.json({
    listings: results.slice(0, query.limit),
    page: query.page,
    hasMore: results.length > query.limit,
  });
}

/**
 * GET /api/listings/cities → [{ city, count, image }], the most listed cities first.
 * The city is the last part of the address ("Kakkanad, Kochi" → "Kochi").
 */
export async function listingCities(_req: Request, res: Response) {
  const cities = await ListingModel.aggregate<{ city: string; count: number; image: string }>([
    { $sort: { createdAt: -1 } },
    { $addFields: { city: { $trim: { input: { $arrayElemAt: [{ $split: ["$address", ","] }, -1] } } } } },
    { $group: { _id: "$city", count: { $sum: 1 }, image: { $first: { $arrayElemAt: ["$images", 0] } } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: 8 },
    { $project: { _id: 0, city: "$_id", count: 1, image: 1 } },
  ]);
  res.json(cities);
}
