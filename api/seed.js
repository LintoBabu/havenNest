/**
 * Fills the database with a demo user and sample listings.
 * Usage: npm run seed   (requires MONGO in .env; wipes only the demo user's listings)
 */
import "dotenv/config";
import mongoose from "mongoose";
import bcryptjs from "bcryptjs";
import User from "./models/user_model.js";
import Listing from "./models/listing_model.js";

const DEMO = { username: "demo", email: "demo@havennest.dev", password: "demo1234" };

const img = (seed) => [1, 2, 3].map((n) => `https://picsum.photos/seed/${seed}-${n}/1200/800`);

const LISTINGS = [
  { name: "Modern 2BHK apartment near the beach", address: "Marine Drive, Kochi", type: "rent", regularPrice: 1200, discountPrice: 950, offer: true, bedrooms: 2, bathrooms: 2, furnished: true, parking: true },
  { name: "Cozy studio in the city centre", address: "MG Road, Bengaluru", type: "rent", regularPrice: 650, bedrooms: 1, bathrooms: 1, furnished: true },
  { name: "Family villa with private garden", address: "Kowdiar, Thiruvananthapuram", type: "sale", regularPrice: 320000, discountPrice: 295000, offer: true, bedrooms: 4, bathrooms: 3, parking: true },
  { name: "Lake-view cottage for weekend stays", address: "Alleppey, Kerala", type: "rent", regularPrice: 900, bedrooms: 2, bathrooms: 1, parking: true },
  { name: "Spacious 3BHK flat with balcony", address: "Kakkanad, Kochi", type: "sale", regularPrice: 145000, bedrooms: 3, bathrooms: 2, furnished: true, parking: true },
  { name: "Minimalist loft for young professionals", address: "Koramangala, Bengaluru", type: "rent", regularPrice: 1500, discountPrice: 1350, offer: true, bedrooms: 1, bathrooms: 1, furnished: true },
  { name: "Heritage house in a quiet neighbourhood", address: "Fort Kochi, Kerala", type: "sale", regularPrice: 410000, bedrooms: 5, bathrooms: 4, parking: true },
  { name: "Budget-friendly room near IT park", address: "Technopark, Thiruvananthapuram", type: "rent", regularPrice: 300, bedrooms: 1, bathrooms: 1 },
];

const description = (l) =>
  `A well-kept ${l.bedrooms}-bedroom home in ${l.address}. ${l.furnished ? "Fully furnished" : "Unfurnished"}, ${
    l.parking ? "with a parking spot" : "street parking only"
  }. Close to shops, schools and public transport.`;

try {
  await mongoose.connect(process.env.MONGO);

  let user = await User.findOne({ email: DEMO.email });
  if (!user) {
    user = await User.create({ ...DEMO, password: await bcryptjs.hash(DEMO.password, 10) });
  }
  await Listing.deleteMany({ userRef: user._id.toString() });
  await Listing.insertMany(
    LISTINGS.map((l, i) => ({
      ...l,
      description: description(l),
      imageUrls: img(`havennest-${i}`),
      userRef: user._id.toString(),
    }))
  );

  console.log(`Seeded ${LISTINGS.length} listings. Demo login: ${DEMO.email} / ${DEMO.password}`);
} catch (err) {
  console.error("Seeding failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
