import { z } from "zod";
import {
  LISTING_TYPES,
  MAX_IMAGES,
  POSSESSION,
  PROPERTY_AGES,
  PROPERTY_TYPES,
  TENANT_TYPES,
} from "./listing.model.js";

const ListingFields = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(10, "Title must be at least 10 characters")
    .max(80, "Title must be at most 80 characters"),
  description: z
    .string({ error: "Description is required" })
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(2000, "Description must be at most 2000 characters"),
  address: z.string({ error: "Address is required" }).trim().min(3, "Address is required").max(200),
  type: z.enum(LISTING_TYPES, { error: "Type must be rent or sale" }),
  price: z.coerce.number().int("Price must be a whole number").min(1, "Price must be positive").max(10_000_000_000, "Price is too high"),
  offer: z.boolean().default(false),
  discountPrice: z.coerce.number().int().min(0, "Discount price cannot be negative").default(0),
  bedrooms: z.coerce.number().int().min(1, "At least 1 bedroom").max(20, "At most 20 bedrooms"),
  bathrooms: z.coerce.number().int().min(1, "At least 1 bathroom").max(20, "At most 20 bathrooms"),
  furnished: z.boolean().default(false),
  parking: z.boolean().default(false),
  images: z
    .array(z.url("Each image must be a URL"))
    .min(1, "At least one image is required")
    .max(MAX_IMAGES, `At most ${MAX_IMAGES} images are allowed`),

  // Both
  propertyType: z.enum(PROPERTY_TYPES, { error: "Choose a property type" }),
  area: z.coerce.number().int("Area must be a whole number").min(100, "Area must be at least 100 sq ft").max(100_000, "Area is too large"),

  // Rent only (ignored on sale listings)
  deposit: z.coerce.number().int().min(0, "Deposit cannot be negative").max(100_000_000).optional(),
  maintenance: z.coerce.number().int().min(0, "Maintenance cannot be negative").max(10_000_000).optional(),
  availableFrom: z.coerce.date({ error: "Enter a valid date" }).nullable().optional(),
  preferredTenants: z.enum(TENANT_TYPES, { error: "Choose who can rent" }).optional(),

  // Sale only (ignored on rent listings)
  negotiable: z.boolean().optional(),
  possession: z.enum(POSSESSION, { error: "Choose a possession status" }).optional(),
  propertyAge: z.enum(PROPERTY_AGES, { error: "Choose the property age" }).optional(),
});

type ListingFieldsInput = z.infer<typeof ListingFields>;

const discountIsLower = (l: Pick<ListingFieldsInput, "offer" | "discountPrice" | "price">) =>
  !l.offer || l.discountPrice < l.price;
const discountRule = { message: "Discount price must be lower than the regular price", path: ["discountPrice"] };

// `owner` is never accepted from the client: unknown keys are stripped by Zod
export const CreateListingSchema = ListingFields.refine(discountIsLower, discountRule);
export const UpdateListingSchema = ListingFields.partial();

export type CreateListingInput = z.infer<typeof CreateListingSchema>;
export type UpdateListingInput = z.infer<typeof UpdateListingSchema>;

const flag = z
  .enum(["true", "false"])
  .optional()
  .transform((v) => v === "true");

export const SearchListingsSchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  type: z.enum(["all", ...LISTING_TYPES]).optional().default("all"),
  offer: flag,
  furnished: flag,
  parking: flag,
  propertyType: z.enum(["all", ...PROPERTY_TYPES]).optional().default("all"),
  /** Rentals open to this kind of tenant (listings marked "any" match too). */
  tenants: z.enum(TENANT_TYPES).optional(),
  sort: z.enum(["newest", "oldest", "price_asc", "price_desc"]).optional().default("newest"),
  limit: z.coerce.number().int().min(1).max(50).optional().default(12),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
});

export type SearchListingsQuery = z.infer<typeof SearchListingsSchema>;
