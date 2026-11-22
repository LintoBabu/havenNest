import { z } from "zod";

export const MAX_IMAGES = 6;

/** Client-side form rules; they mirror the server's, which stay the source of truth. */
export const listingFormSchema = z
  .object({
    title: z.string().trim().min(10, "At least 10 characters").max(80, "At most 80 characters"),
    description: z.string().trim().min(20, "At least 20 characters").max(2000, "At most 2000 characters"),
    address: z.string().trim().min(3, "Enter an address"),
    type: z.enum(["rent", "sale"]),
    price: z.number({ error: "Enter a price" }).int("Whole numbers only").min(1, "Must be positive"),
    offer: z.boolean(),
    discountPrice: z.number({ error: "Enter a price" }).int("Whole numbers only").min(0),
    bedrooms: z.number({ error: "Required" }).int().min(1, "At least 1").max(20, "At most 20"),
    bathrooms: z.number({ error: "Required" }).int().min(1, "At least 1").max(20, "At most 20"),
    furnished: z.boolean(),
    parking: z.boolean(),
    images: z.array(z.string()).min(1, "Add at least one photo").max(MAX_IMAGES),
  })
  .refine((v) => !v.offer || v.discountPrice < v.price, {
    message: "Must be lower than the regular price",
    path: ["discountPrice"],
  });

export type ListingFormValues = z.infer<typeof listingFormSchema>;

export const EMPTY_LISTING: ListingFormValues = {
  title: "",
  description: "",
  address: "",
  type: "rent",
  price: 1000,
  offer: false,
  discountPrice: 0,
  bedrooms: 1,
  bathrooms: 1,
  furnished: false,
  parking: false,
  images: [],
};
