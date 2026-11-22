import { z } from "zod";
import type { DefaultValues } from "react-hook-form";
import { POSSESSION_STATUSES, PROPERTY_AGES, PROPERTY_TYPES, TENANT_TYPES } from "@/types/api";

export const MAX_IMAGES = 6;

/** Client-side form rules; they mirror the server's, which stay the source of truth. */
const commonFields = z.object({
  title: z.string().trim().min(10, "At least 10 characters").max(80, "At most 80 characters"),
  description: z.string().trim().min(20, "At least 20 characters").max(2000, "At most 2000 characters"),
  address: z.string().trim().min(3, "Enter an address"),
  price: z.number({ error: "Enter a price" }).int("Whole numbers only").min(1, "Enter a price"),
  offer: z.boolean(),
  discountPrice: z.number({ error: "Enter a price" }).int("Whole numbers only").min(0),
  bedrooms: z.number({ error: "Required" }).int().min(1, "At least 1").max(20, "At most 20"),
  bathrooms: z.number({ error: "Required" }).int().min(1, "At least 1").max(20, "At most 20"),
  furnished: z.boolean(),
  parking: z.boolean(),
  images: z.array(z.string()).min(1, "Add at least one photo").max(MAX_IMAGES),
  propertyType: z.enum(PROPERTY_TYPES, { error: "Choose a property type" }),
  area: z.number({ error: "Enter the area" }).int("Whole numbers only")
    .min(100, "At least 100 sq ft").max(100_000, "At most 100,000 sq ft"),
});

export const listingFormSchema = z
  .discriminatedUnion("type", [
    commonFields.extend({
      type: z.literal("rent"),
      deposit: z.number().int().min(0).max(100_000_000, "Deposit is too high").optional(),
      maintenance: z.number().int().min(0).max(10_000_000, "Maintenance is too high").optional(),
      availableFrom: z.iso.date({ error: "Enter a valid date" }).optional(),
      preferredTenants: z.enum(TENANT_TYPES).optional(),
    }),
    commonFields.extend({
      type: z.literal("sale"),
      negotiable: z.boolean().optional(),
      possession: z.enum(POSSESSION_STATUSES).optional(),
      propertyAge: z.enum(PROPERTY_AGES).optional(),
    }),
  ])
  .refine((v) => !v.offer || v.discountPrice < v.price, {
    message: "Must be lower than the regular price",
    path: ["discountPrice"],
  });

export type ListingFormValues = z.infer<typeof listingFormSchema>;

export const EMPTY_LISTING: DefaultValues<ListingFormValues> = {
  title: "",
  description: "",
  address: "",
  type: "rent",
  price: 0,
  offer: false,
  discountPrice: 0,
  bedrooms: 1,
  bathrooms: 1,
  furnished: false,
  parking: false,
  images: [],
};
