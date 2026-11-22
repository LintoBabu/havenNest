/**
 * Fills the database with a demo user and sample listings.
 * Usage: npm run seed   (only replaces the demo user's own listings)
 */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { getEnv } from "../config/env.js";
import { ListingModel, type Listing } from "../features/listings/listing.model.js";
import { UserModel } from "../features/users/user.model.js";

export const DEMO_USER = { username: "demo", email: "demo@havennest.dev", password: "demo1234" };

// Free-to-use photos from Unsplash
const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

const PHOTOS = [
  "photo-1600596542815-ffad4c1539a9",
  "photo-1600585154340-be6161a56a0c",
  "photo-1600607687939-ce8a6c25118c",
  "photo-1564013799919-ab600027ffc6",
  "photo-1512917774080-9991f1c4c750",
  "photo-1570129477492-45c003edd2be",
  "photo-1502672260266-1c1ef2d93688",
  "photo-1522708323590-d24dbb6b0267",
  "photo-1560448204-e02f11c3d0e2",
  "photo-1493809842364-78817add7ffb",
  "photo-1484154218962-a197022b5858",
  "photo-1556909114-f6e7ad7d3136",
];

type SeedListing = Omit<Listing, "owner" | "images" | "description" | "createdAt" | "updatedAt">;

const LISTINGS: SeedListing[] = [
  { title: "Modern 2BHK apartment near the beach", address: "Marine Drive, Kochi", type: "rent", price: 1200, discountPrice: 950, offer: true, bedrooms: 2, bathrooms: 2, furnished: true, parking: true },
  { title: "Bright studio in the city centre", address: "MG Road, Bengaluru", type: "rent", price: 650, discountPrice: 0, offer: false, bedrooms: 1, bathrooms: 1, furnished: true, parking: false },
  { title: "Family villa with a private garden", address: "Kowdiar, Thiruvananthapuram", type: "sale", price: 320000, discountPrice: 295000, offer: true, bedrooms: 4, bathrooms: 3, furnished: false, parking: true },
  { title: "Lake-view cottage for slow weekends", address: "Alleppey, Kerala", type: "rent", price: 900, discountPrice: 0, offer: false, bedrooms: 2, bathrooms: 1, furnished: false, parking: true },
  { title: "Spacious 3BHK flat with a balcony", address: "Kakkanad, Kochi", type: "sale", price: 145000, discountPrice: 0, offer: false, bedrooms: 3, bathrooms: 2, furnished: true, parking: true },
  { title: "Minimalist loft for young professionals", address: "Koramangala, Bengaluru", type: "rent", price: 1500, discountPrice: 1350, offer: true, bedrooms: 1, bathrooms: 1, furnished: true, parking: false },
  { title: "Restored heritage house with courtyard", address: "Fort Kochi, Kerala", type: "sale", price: 410000, discountPrice: 0, offer: false, bedrooms: 5, bathrooms: 4, furnished: false, parking: true },
  { title: "Budget-friendly room near the IT park", address: "Technopark, Thiruvananthapuram", type: "rent", price: 300, discountPrice: 0, offer: false, bedrooms: 1, bathrooms: 1, furnished: false, parking: false },
  { title: "Penthouse with skyline views", address: "Whitefield, Bengaluru", type: "sale", price: 560000, discountPrice: 520000, offer: true, bedrooms: 4, bathrooms: 4, furnished: true, parking: true },
];

const describe = (l: SeedListing) =>
  `A well-kept ${l.bedrooms}-bedroom home in ${l.address}. ${l.furnished ? "Fully furnished" : "Unfurnished"}, ${
    l.parking ? "with a dedicated parking spot" : "with street parking nearby"
  }. Close to shops, schools and public transport, with plenty of natural light throughout.`;

async function seed() {
  await mongoose.connect(getEnv().MONGO_URI);

  let user = await UserModel.findOne({ email: DEMO_USER.email });
  if (!user) {
    user = await UserModel.create({ ...DEMO_USER, password: await bcrypt.hash(DEMO_USER.password, 10) });
  }

  await ListingModel.deleteMany({ owner: user._id });
  await ListingModel.insertMany(
    LISTINGS.map((l, i) => ({
      ...l,
      description: describe(l),
      images: [0, 1, 2].map((n) => photo(PHOTOS[(i + n * 4) % PHOTOS.length]!)),
      owner: user._id,
    })),
  );

  console.log(`Seeded ${LISTINGS.length} listings. Demo login: ${DEMO_USER.email} / ${DEMO_USER.password}`);
}

seed()
  .catch((err: Error) => {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
