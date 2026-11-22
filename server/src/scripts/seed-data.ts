/**
 * Demo data for `pnpm seed`: realistic homes across Kerala and South Indian IT cities.
 * Photos are free-to-use images from Unsplash (https://unsplash.com/license).
 * Prices are in Indian rupees: per month for rentals, total for sales.
 */
import type { Listing } from "../features/listings/listing.model.js";

const unsplash = (id: string) => `https://images.unsplash.com/${id}`;

/** Outside views, used as the cover photo. */
const EXTERIORS = [
  "photo-1600596542815-ffad4c1539a9",
  "photo-1600585154340-be6161a56a0c",
  "photo-1564013799919-ab600027ffc6",
  "photo-1512917774080-9991f1c4c750",
  "photo-1570129477492-45c003edd2be",
  "photo-1580587771525-78b9dba3b914",
  "photo-1568605114967-8130f3a36994",
  "photo-1583608205776-bfd35f0d9f83",
  "photo-1605276374104-dee2a0ed3cd6",
  "photo-1600047509807-ba8f99d2cdde",
  "photo-1613490493576-7fde63acd811",
  "photo-1598928506311-c55ded91a20c",
  "photo-1599809275671-b5942cabc7a2",
  "photo-1605146769289-440113cc3d00",
  "photo-1572120360610-d971b9d7767c",
  "photo-1576941089067-2de3c901e126",
  "photo-1558036117-15d82a90b9b1",
  "photo-1449844908441-8829872d2607",
  "photo-1416331108676-a22ccb276e35",
  "photo-1430285561322-7808604715df",
  "photo-1494526585095-c41746248156",
  "photo-1510627489930-0c1b0bfb6785",
  "photo-1523217582562-09d0def993a6",
  "photo-1600566753190-17f0baa2a6c3",
  "photo-1600607688969-a5bfcd646154",
  "photo-1600585154526-990dced4db0d",
  "photo-1600585154363-67eb9e2e2099",
  "photo-1600563438938-a9a27216b4f5",
];

/** Living rooms, bedrooms, kitchens and bathrooms. */
const INTERIORS = [
  "photo-1600607687939-ce8a6c25118c",
  "photo-1502672260266-1c1ef2d93688",
  "photo-1522708323590-d24dbb6b0267",
  "photo-1560448204-e02f11c3d0e2",
  "photo-1493809842364-78817add7ffb",
  "photo-1484154218962-a197022b5858",
  "photo-1600566753086-00f18fb6b3ea",
  "photo-1600210492486-724fe5c67fb0",
  "photo-1600121848594-d8644e57abab",
  "photo-1600573472550-8090b5e0745e",
  "photo-1616594039964-ae9021a400a0",
  "photo-1616046229478-9901c5536a45",
  "photo-1618221195710-dd6b41faaea6",
  "photo-1617806118233-18e1de247200",
  "photo-1615874959474-d609969a20ed",
  "photo-1586023492125-27b2c045efd7",
  "photo-1594026112284-02bb6f3352fe",
  "photo-1600607687644-c7171b42498f",
  "photo-1600566752355-35792bedcfea",
  "photo-1604014237800-1c9102c219da",
  "photo-1554995207-c18c203602cb",
  "photo-1552321554-5fefe8c9ef14",
  "photo-1507089947368-19c1da9775ae",
  "photo-1505691938895-1758d7feb511",
  "photo-1513694203232-719a280e022f",
  "photo-1524758631624-e2822e304c36",
  "photo-1613977257363-707ba9348227",
];

/** One exterior cover plus four distinct interiors, spread evenly across the pool. */
export function photosFor(index: number): string[] {
  const cover = EXTERIORS[index % EXTERIORS.length]!;
  const inside = [0, 1, 2, 3].map((n) => INTERIORS[(index * 3 + n * 7) % INTERIORS.length]!);
  return [cover, ...inside].map(unsplash);
}

export const OWNERS = [
  { username: "demo", email: "demo@havennest.dev", password: "demo1234" },
  { username: "anjali.menon", email: "anjali.menon@example.com", password: "demo1234" },
  { username: "rahul.nair", email: "rahul.nair@example.com", password: "demo1234" },
  { username: "fathima.k", email: "fathima.k@example.com", password: "demo1234" },
] as const;

type DetailFields =
  | "propertyType" | "area"
  | "deposit" | "maintenance" | "availableFrom" | "preferredTenants"
  | "negotiable" | "possession" | "propertyAge";

export type SeedListing = Omit<Listing, "owner" | "images" | "createdAt" | "updatedAt" | DetailFields> & {
  /** Index into OWNERS. */
  ownerIndex: number;
  /** How many days ago it was listed, so "newest first" looks natural. */
  daysAgo: number;
};

export const LISTINGS: SeedListing[] = [
  {
    title: "Sea-facing 3BHK apartment on Marine Drive",
    description:
      "Wake up to backwater and harbour views from every bedroom. This 9th-floor apartment has a large living room with a balcony, modular kitchen, covered parking and 24/7 security. Walking distance to Broadway, Menaka and the Water Metro jetty.",
    address: "Marine Drive, Kochi",
    type: "rent", price: 48000, offer: true, discountPrice: 44000,
    bedrooms: 3, bathrooms: 3, furnished: true, parking: true, ownerIndex: 0, daysAgo: 1,
  },
  {
    title: "Modern 2BHK near Infopark, ready to move in",
    description:
      "A bright, semi-furnished flat five minutes from Infopark Phase 1. Wardrobes, ACs in both bedrooms, piped gas and a gym and pool in the complex. Ideal for working professionals or a small family.",
    address: "Kakkanad, Kochi",
    type: "rent", price: 26000, offer: false, discountPrice: 0,
    bedrooms: 2, bathrooms: 2, furnished: true, parking: true, ownerIndex: 1, daysAgo: 2,
  },
  {
    title: "Traditional nalukettu home with courtyard",
    description:
      "A restored Kerala-style home built around an open nadumuttam courtyard, with teak pillars, laterite walls and a tiled roof. Updated wiring, plumbing and modern bathrooms, on 20 cents of land with coconut and mango trees.",
    address: "Ayyanthole, Thrissur",
    type: "sale", price: 21500000, offer: false, discountPrice: 0,
    bedrooms: 4, bathrooms: 3, furnished: false, parking: true, ownerIndex: 2, daysAgo: 3,
  },
  {
    title: "Lake-view cottage on the Alleppey backwaters",
    description:
      "A peaceful two-bedroom cottage right on the water, with its own small jetty and a sit-out facing the paddy fields. Fully furnished, with reliable Wi-Fi for remote work. Monthly stays preferred.",
    address: "Kainakary, Alappuzha",
    type: "rent", price: 32000, offer: true, discountPrice: 28000,
    bedrooms: 2, bathrooms: 2, furnished: true, parking: true, ownerIndex: 3, daysAgo: 4,
  },
  {
    title: "Spacious 4BHK villa in a gated community",
    description:
      "An independent villa in a quiet gated community with a clubhouse, children's play area and round-the-clock security. Double-height living room, home office, solar water heater and a private garden.",
    address: "Kowdiar, Thiruvananthapuram",
    type: "sale", price: 18500000, offer: true, discountPrice: 16900000,
    bedrooms: 4, bathrooms: 4, furnished: false, parking: true, ownerIndex: 0, daysAgo: 5,
  },
  {
    title: "Budget studio near Technopark Phase 3",
    description:
      "A compact, fully furnished studio with a kitchenette, washing machine and power backup. Shuttle stop at the gate and plenty of restaurants nearby. Great for a single professional starting out.",
    address: "Kazhakkoottam, Thiruvananthapuram",
    type: "rent", price: 11000, offer: false, discountPrice: 0,
    bedrooms: 1, bathrooms: 1, furnished: true, parking: false, ownerIndex: 1, daysAgo: 6,
  },
  {
    title: "Tea-estate bungalow with mountain views",
    description:
      "A colonial-era planter's bungalow surrounded by tea gardens, with a fireplace, wooden floors and wide verandas. Cool weather all year. Sold with 1 acre of land, which suits a homestay.",
    address: "Chinnakanal, Munnar",
    type: "sale", price: 34000000, offer: false, discountPrice: 0,
    bedrooms: 5, bathrooms: 4, furnished: true, parking: true, ownerIndex: 2, daysAgo: 7,
  },
  {
    title: "3BHK independent house near Calicut beach",
    description:
      "A two-storey family home on a quiet lane, ten minutes from Kozhikode beach and the SM Street market. Separate dining area, a work area with an extra kitchen, and a terrace with sea breeze in the evenings.",
    address: "West Hill, Kozhikode",
    type: "sale", price: 9500000, offer: false, discountPrice: 0,
    bedrooms: 3, bathrooms: 3, furnished: false, parking: true, ownerIndex: 3, daysAgo: 8,
  },
  {
    title: "Premium penthouse with a private terrace",
    description:
      "A top-floor penthouse with a wraparound terrace garden and skyline views. Italian marble, a home automation system, two covered parking spots and access to an infinity pool.",
    address: "Edappally, Kochi",
    type: "sale", price: 42000000, offer: true, discountPrice: 39500000,
    bedrooms: 4, bathrooms: 5, furnished: true, parking: true, ownerIndex: 0, daysAgo: 9,
  },
  {
    title: "Cosy 1BHK in Fort Kochi heritage zone",
    description:
      "A charming first-floor flat in a Dutch-era building, steps from the Chinese fishing nets, cafés and art galleries. High ceilings, wooden windows and a small balcony over a quiet street.",
    address: "Fort Kochi, Kochi",
    type: "rent", price: 18000, offer: false, discountPrice: 0,
    bedrooms: 1, bathrooms: 1, furnished: true, parking: false, ownerIndex: 1, daysAgo: 10,
  },
  {
    title: "Hillside villa with plantation views in Wayanad",
    description:
      "A modern villa on a coffee and pepper estate, with floor-to-ceiling windows, a fireplace and a large deck looking over the valley. Five minutes from the main road, with a caretaker's cottage on site.",
    address: "Vythiri, Wayanad",
    type: "sale", price: 27500000, offer: false, discountPrice: 0,
    bedrooms: 4, bathrooms: 4, furnished: true, parking: true, ownerIndex: 2, daysAgo: 11,
  },
  {
    title: "Affordable 2BHK flat close to Lulu Mall",
    description:
      "A well-maintained flat in an established residential building, close to Lulu Mall, Edappally metro station and the NH bypass. Lift, generator backup and covered parking.",
    address: "Edappally, Kochi",
    type: "sale", price: 6200000, offer: true, discountPrice: 5800000,
    bedrooms: 2, bathrooms: 2, furnished: false, parking: true, ownerIndex: 3, daysAgo: 12,
  },
  {
    title: "Furnished 3BHK for families near Kowdiar",
    description:
      "A spacious, fully furnished flat in a family-friendly building, close to top schools and Kowdiar Palace. Three ACs, a modular kitchen, a dining area and two balconies.",
    address: "Kowdiar, Thiruvananthapuram",
    type: "rent", price: 35000, offer: false, discountPrice: 0,
    bedrooms: 3, bathrooms: 3, furnished: true, parking: true, ownerIndex: 0, daysAgo: 13,
  },
  {
    title: "Beach-side holiday home in Varkala",
    description:
      "A short walk from the Varkala cliff and Papanasam beach. Two bedrooms with sea-facing balconies, an open kitchen and a garden with hammocks. Popular with long-stay visitors and remote workers.",
    address: "North Cliff, Varkala",
    type: "rent", price: 40000, offer: true, discountPrice: 36000,
    bedrooms: 2, bathrooms: 2, furnished: true, parking: true, ownerIndex: 1, daysAgo: 14,
  },
  {
    title: "New 3BHK apartment in Thrissur town",
    description:
      "A brand-new apartment in a RERA-registered project, five minutes from Swaraj Round. Vitrified tiles, a power-backup lift, CCTV, a rooftop party area and a children's play area.",
    address: "Punkunnam, Thrissur",
    type: "sale", price: 7800000, offer: false, discountPrice: 0,
    bedrooms: 3, bathrooms: 3, furnished: false, parking: true, ownerIndex: 2, daysAgo: 15,
  },
  {
    title: "Shared-friendly 3BHK for students in Kottayam",
    description:
      "A large, semi-furnished house suited to students or young professionals sharing, near the medical college and the KSRTC stand. Study tables, wardrobes and a covered sit-out.",
    address: "Gandhinagar, Kottayam",
    type: "rent", price: 21000, offer: false, discountPrice: 0,
    bedrooms: 3, bathrooms: 2, furnished: true, parking: true, ownerIndex: 3, daysAgo: 16,
  },
  {
    title: "Luxury 4BHK duplex in Whitefield",
    description:
      "A duplex apartment in a premium gated township close to ITPL and the metro, with a private lift lobby, two balconies and servant quarters. The township has a clubhouse, tennis courts and a large pool.",
    address: "Whitefield, Bengaluru",
    type: "sale", price: 38500000, offer: false, discountPrice: 0,
    bedrooms: 4, bathrooms: 4, furnished: false, parking: true, ownerIndex: 0, daysAgo: 17,
  },
  {
    title: "Minimalist 1BHK loft in Koramangala",
    description:
      "A designer loft with exposed brick, a mezzanine bedroom and large windows, in the heart of Koramangala's café and startup district. Fully furnished, including a dishwasher and fast fibre internet.",
    address: "Koramangala, Bengaluru",
    type: "rent", price: 42000, offer: true, discountPrice: 38000,
    bedrooms: 1, bathrooms: 1, furnished: true, parking: false, ownerIndex: 1, daysAgo: 18,
  },
  {
    title: "2BHK near the OMR IT corridor",
    description:
      "A well-ventilated flat in a gated community on Old Mahabalipuram Road, close to the major tech parks. Covered parking, a pool, a gym and a supermarket inside the complex.",
    address: "Sholinganallur, Chennai",
    type: "rent", price: 24000, offer: false, discountPrice: 0,
    bedrooms: 2, bathrooms: 2, furnished: false, parking: true, ownerIndex: 2, daysAgo: 19,
  },
  {
    title: "Independent house with garden in Palakkad",
    description:
      "A single-storey home on 15 cents with a vegetable garden, a well and mature coconut palms. Quiet surroundings with a clear view of the Western Ghats, ten minutes from Palakkad town.",
    address: "Olavakkode, Palakkad",
    type: "sale", price: 5400000, offer: false, discountPrice: 0,
    bedrooms: 3, bathrooms: 2, furnished: false, parking: true, ownerIndex: 3, daysAgo: 20,
  },
  {
    title: "Riverside villa in Aluva with private ghat",
    description:
      "A rare riverfront property on the Periyar, with steps down to a private bathing ghat. Large living spaces, an upper-floor family lounge and a landscaped lawn. Twenty minutes from Kochi airport.",
    address: "Aluva, Kochi",
    type: "sale", price: 24500000, offer: true, discountPrice: 22900000,
    bedrooms: 4, bathrooms: 4, furnished: true, parking: true, ownerIndex: 0, daysAgo: 21,
  },
  {
    title: "Compact 2BHK for rent in Kannur town",
    description:
      "A neat, unfurnished flat on the second floor, close to Kannur railway station and the fort. Good water supply, a covered car park and friendly neighbours.",
    address: "Thavakkara, Kannur",
    type: "rent", price: 14000, offer: false, discountPrice: 0,
    bedrooms: 2, bathrooms: 2, furnished: false, parking: true, ownerIndex: 1, daysAgo: 22,
  },
  {
    title: "Serviced apartment near Kochi airport",
    description:
      "A hotel-style serviced apartment with weekly housekeeping, a 24-hour front desk and an airport shuttle. Ideal for frequent flyers, NRIs on short visits or anyone relocating to Kochi.",
    address: "Nedumbassery, Kochi",
    type: "rent", price: 30000, offer: true, discountPrice: 27000,
    bedrooms: 1, bathrooms: 1, furnished: true, parking: true, ownerIndex: 2, daysAgo: 23,
  },
  {
    title: "Kovalam beach villa with a pool",
    description:
      "A contemporary villa a short walk from Lighthouse Beach, with a private pool, an outdoor shower and a rooftop deck facing the Arabian Sea. Currently run as a successful holiday rental.",
    address: "Kovalam, Thiruvananthapuram",
    type: "sale", price: 31000000, offer: false, discountPrice: 0,
    bedrooms: 4, bathrooms: 5, furnished: true, parking: true, ownerIndex: 3, daysAgo: 24,
  },
];

/** Listing indexes (into LISTINGS) the demo user has saved. */
export const SAVED_BY_DEMO = [3, 6, 10, 17];

type SeedEnquiry = {
  listingIndex: number;
  fromIndex: number;
  message: string;
  phone?: string;
  hoursAgo: number;
  read?: boolean;
};

/** Enquiries between the demo owners (index 0 = demo). */
export const ENQUIRIES: SeedEnquiry[] = [
  {
    listingIndex: 0, fromIndex: 1, hoursAgo: 3,
    message: "Hi! Is the Marine Drive flat still available from 1st December? We're a family of three and would like to see it this weekend.",
    phone: "+91 98470 12345",
  },
  {
    listingIndex: 4, fromIndex: 3, hoursAgo: 20,
    message: "Hello, we're very interested in the Kowdiar villa. Is the price negotiable, and are home loan documents ready?",
  },
  {
    listingIndex: 8, fromIndex: 2, hoursAgo: 52, read: true,
    message: "Could you share the maintenance charges and the possession timeline for the penthouse?",
    phone: "+91 94460 55501",
  },
  {
    listingIndex: 3, fromIndex: 0, hoursAgo: 30,
    message: "Hi Fathima, is the Kainakary cottage available for three months from January? I work remotely and need good Wi-Fi.",
  },
];

type RentDetails = {
  deposit: number;
  maintenance: number;
  /** Days from today until the home is available. */
  availableInDays: number;
  preferredTenants: NonNullable<Listing["preferredTenants"]>;
};
type SaleDetails = {
  negotiable: boolean;
  possession: NonNullable<Listing["possession"]>;
  propertyAge: NonNullable<Listing["propertyAge"]>;
};
type SeedDetails = {
  propertyType: NonNullable<Listing["propertyType"]>;
  area: number;
} & ({ rent: RentDetails } | { sale: SaleDetails });

/** Extra details for LISTINGS, in the same order. Areas in sq ft, money in rupees. */
export const DETAILS: SeedDetails[] = [
  { propertyType: "apartment", area: 1650, rent: { deposit: 150000, maintenance: 4500, availableInDays: 10, preferredTenants: "family" } },
  { propertyType: "apartment", area: 1150, rent: { deposit: 75000, maintenance: 2500, availableInDays: 0, preferredTenants: "any" } },
  { propertyType: "house", area: 2800, sale: { negotiable: true, possession: "ready", propertyAge: "10-plus" } },
  { propertyType: "house", area: 950, rent: { deposit: 60000, maintenance: 0, availableInDays: 5, preferredTenants: "any" } },
  { propertyType: "villa", area: 3200, sale: { negotiable: false, possession: "ready", propertyAge: "under-5" } },
  { propertyType: "studio", area: 420, rent: { deposit: 25000, maintenance: 800, availableInDays: 0, preferredTenants: "bachelors" } },
  { propertyType: "house", area: 4200, sale: { negotiable: true, possession: "ready", propertyAge: "10-plus" } },
  { propertyType: "house", area: 1850, sale: { negotiable: true, possession: "ready", propertyAge: "5-10" } },
  { propertyType: "apartment", area: 3600, sale: { negotiable: false, possession: "ready", propertyAge: "new" } },
  { propertyType: "apartment", area: 650, rent: { deposit: 50000, maintenance: 1000, availableInDays: 14, preferredTenants: "any" } },
  { propertyType: "villa", area: 3400, sale: { negotiable: false, possession: "under-construction", propertyAge: "new" } },
  { propertyType: "apartment", area: 1080, sale: { negotiable: true, possession: "ready", propertyAge: "10-plus" } },
  { propertyType: "apartment", area: 1550, rent: { deposit: 120000, maintenance: 3500, availableInDays: 7, preferredTenants: "family" } },
  { propertyType: "house", area: 1100, rent: { deposit: 80000, maintenance: 0, availableInDays: 3, preferredTenants: "any" } },
  { propertyType: "apartment", area: 1420, sale: { negotiable: false, possession: "under-construction", propertyAge: "new" } },
  { propertyType: "house", area: 1500, rent: { deposit: 60000, maintenance: 0, availableInDays: 0, preferredTenants: "bachelors" } },
  { propertyType: "apartment", area: 3100, sale: { negotiable: true, possession: "ready", propertyAge: "under-5" } },
  { propertyType: "studio", area: 720, rent: { deposit: 150000, maintenance: 3000, availableInDays: 0, preferredTenants: "any" } },
  { propertyType: "apartment", area: 1100, rent: { deposit: 100000, maintenance: 3000, availableInDays: 20, preferredTenants: "company" } },
  { propertyType: "house", area: 1600, sale: { negotiable: true, possession: "ready", propertyAge: "10-plus" } },
  { propertyType: "villa", area: 3800, sale: { negotiable: true, possession: "ready", propertyAge: "5-10" } },
  { propertyType: "apartment", area: 900, rent: { deposit: 40000, maintenance: 1200, availableInDays: 0, preferredTenants: "family" } },
  { propertyType: "apartment", area: 600, rent: { deposit: 30000, maintenance: 0, availableInDays: 0, preferredTenants: "company" } },
  { propertyType: "villa", area: 2900, sale: { negotiable: false, possession: "ready", propertyAge: "under-5" } },
];
