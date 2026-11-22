/**
 * Fills the database with demo owners and realistic sample listings.
 * Usage: pnpm seed   (replaces only the demo owners' listings; safe to re-run)
 */
import mongoose from "mongoose";
import { getEnv } from "../config/env.js";
import { EnquiryModel } from "../features/enquiries/enquiry.model.js";
import { ListingModel } from "../features/listings/listing.model.js";
import { avatarFor, UserModel } from "../features/users/user.model.js";
import { hashPassword } from "../utils/password.js";
import { DETAILS, ENQUIRIES, LISTINGS, OWNERS, photosFor, SAVED_BY_DEMO } from "./seed-data.js";

const DAY_MS = 24 * 60 * 60 * 1000;

async function seed() {
  const env = getEnv();
  await mongoose.connect(env.MONGO_URI, { dbName: env.MONGO_DB_NAME });

  const owners = await Promise.all(
    OWNERS.map(async (o) => {
      const existing = await UserModel.findOne({ email: o.email });
      if (existing) {
        existing.avatar = avatarFor(o.username);
        return existing.save();
      }
      return UserModel.create({ ...o, avatar: avatarFor(o.username), password: await hashPassword(o.password) });
    }),
  );

  const ownerIds = owners.map((o) => o._id);
  await EnquiryModel.deleteMany({ $or: [{ from: { $in: ownerIds } }, { to: { $in: ownerIds } }] });
  await ListingModel.deleteMany({ owner: { $in: ownerIds } });

  const now = Date.now();
  const listings = await ListingModel.insertMany(
    LISTINGS.map(({ ownerIndex, daysAgo, ...listing }, i) => {
      const listedAt = new Date(now - daysAgo * DAY_MS);
      const details = DETAILS[i]!;
      if (("rent" in details) !== (listing.type === "rent")) throw new Error(`Seed details don't match type for "${listing.title}"`);
      const typeFields =
        "rent" in details
          ? {
              deposit: details.rent.deposit,
              maintenance: details.rent.maintenance,
              availableFrom: new Date(now + details.rent.availableInDays * DAY_MS),
              preferredTenants: details.rent.preferredTenants,
            }
          : details.sale;
      return {
        ...listing,
        propertyType: details.propertyType,
        area: details.area,
        ...typeFields,
        images: photosFor(i),
        owner: owners[ownerIndex]!._id,
        createdAt: listedAt,
        updatedAt: listedAt,
      };
    }),
    { timestamps: false }, // keep the backdated createdAt values
  );

  // Sample conversations and saved homes, so the demo account's profile tabs aren't empty
  await EnquiryModel.insertMany(
    ENQUIRIES.map((e) => {
      const listing = listings[e.listingIndex]!;
      const createdAt = new Date(now - e.hoursAgo * 3_600_000);
      return {
        listing: listing._id,
        from: owners[e.fromIndex]!._id,
        to: listing.owner,
        message: e.message,
        phone: e.phone,
        readAt: e.read ? createdAt : undefined,
        createdAt,
        updatedAt: createdAt,
      };
    }),
    { timestamps: false },
  );
  await UserModel.updateOne({ _id: owners[0]!._id }, { $set: { saved: SAVED_BY_DEMO.map((i) => listings[i]!._id) } });

  const demo = OWNERS[0];
  console.log(`Seeded ${LISTINGS.length} listings from ${OWNERS.length} owners.`);
  console.log(`Demo login: ${demo.email} / ${demo.password}`);
}

seed()
  .catch((err: Error) => {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
