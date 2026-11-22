/**
 * Fills the database with demo owners and realistic sample listings.
 * Usage: pnpm seed   (replaces only the demo owners' listings; safe to re-run)
 */
import mongoose from "mongoose";
import { getEnv } from "../config/env.js";
import { ListingModel } from "../features/listings/listing.model.js";
import { avatarFor, UserModel } from "../features/users/user.model.js";
import { hashPassword } from "../utils/password.js";
import { LISTINGS, OWNERS, photosFor } from "./seed-data.js";

const DAY_MS = 24 * 60 * 60 * 1000;

async function seed() {
  await mongoose.connect(getEnv().MONGO_URI);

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

  await ListingModel.deleteMany({ owner: { $in: owners.map((o) => o._id) } });

  const now = Date.now();
  await ListingModel.insertMany(
    LISTINGS.map(({ ownerIndex, daysAgo, ...listing }, i) => {
      const listedAt = new Date(now - daysAgo * DAY_MS);
      return {
        ...listing,
        images: photosFor(i),
        owner: owners[ownerIndex]!._id,
        createdAt: listedAt,
        updatedAt: listedAt,
      };
    }),
    { timestamps: false }, // keep the backdated createdAt values
  );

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
