import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";

export const LISTING_TYPES = ["rent", "sale"] as const;
export const MAX_IMAGES = 6;
export const PROPERTY_TYPES = ["apartment", "house", "villa", "studio"] as const;
export const TENANT_TYPES = ["any", "family", "bachelors", "company"] as const;
export const POSSESSION = ["ready", "under-construction"] as const;
export const PROPERTY_AGES = ["new", "under-5", "5-10", "10-plus"] as const;

const listingSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    type: { type: String, required: true, enum: LISTING_TYPES },
    /** Regular price: per month for rentals, total for sales. */
    price: { type: Number, required: true, min: 1 },
    offer: { type: Boolean, default: false },
    /** Only meaningful when `offer` is true; always lower than `price`. */
    discountPrice: { type: Number, default: 0, min: 0 },
    bedrooms: { type: Number, required: true, min: 1, max: 20 },
    bathrooms: { type: Number, required: true, min: 1, max: 20 },
    furnished: { type: Boolean, default: false },
    parking: { type: Boolean, default: false },
    images: { type: [String], required: true },

    // ---- Both rent and sale
    propertyType: { type: String, enum: PROPERTY_TYPES },
    /** Built-up area in square feet. */
    area: { type: Number, min: 100, max: 100_000 },

    // ---- Rent only (cleared on sale listings)
    /** Refundable security deposit, in rupees. */
    deposit: { type: Number, min: 0 },
    /** Monthly maintenance / society charges, in rupees (0 = included in rent). */
    maintenance: { type: Number, min: 0 },
    availableFrom: { type: Date },
    preferredTenants: { type: String, enum: TENANT_TYPES },

    // ---- Sale only (cleared on rent listings)
    negotiable: { type: Boolean },
    possession: { type: String, enum: POSSESSION },
    propertyAge: { type: String, enum: PROPERTY_AGES },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true, optimisticConcurrency: true },
);

listingSchema.index({ createdAt: -1 });
listingSchema.index({ type: 1, price: 1 });
listingSchema.index({ propertyType: 1 });

export type Listing = InferSchemaType<typeof listingSchema>;
export type ListingDocument = HydratedDocument<Listing>;

export const ListingModel = model("Listing", listingSchema);

const RENT_ONLY = ["deposit", "maintenance", "availableFrom", "preferredTenants"] as const;
const SALE_ONLY = ["negotiable", "possession", "propertyAge"] as const;
const listingCalendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata", dateStyle: "short" });

/**
 * Keeps a listing consistent with its type: fills sensible defaults for its own fields
 * and clears the other type's fields (e.g. switching rent → sale drops the deposit).
 */
export function applyTypeRules(listing: ListingDocument) {
  if (listing.type === "rent") {
    for (const field of SALE_ONLY) listing.set(field, undefined);
    listing.deposit ??= 0;
    listing.maintenance ??= 0;
    // Store the Indian calendar date at UTC midnight, like an explicit date from the form.
    listing.availableFrom ??= new Date(listingCalendar.format(Date.now()));
    listing.preferredTenants ??= "any";
  } else {
    for (const field of RENT_ONLY) listing.set(field, undefined);
    listing.negotiable ??= false;
    listing.possession ??= "ready";
    listing.propertyAge ??= "new";
  }
}
