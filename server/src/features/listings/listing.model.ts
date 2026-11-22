import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";

export const LISTING_TYPES = ["rent", "sale"] as const;
export const MAX_IMAGES = 6;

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
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

listingSchema.index({ createdAt: -1 });
listingSchema.index({ type: 1, price: 1 });

export type Listing = InferSchemaType<typeof listingSchema>;
export type ListingDocument = HydratedDocument<Listing>;

export const ListingModel = model("Listing", listingSchema);
