/** Shapes returned by the HavenNest API. */

export type User = {
  _id: string;
  username: string;
  displayName?: string;
  email: string;
  avatar: string;
  createdAt: string;
  updatedAt: string;
};

export type PublicUser = Pick<User, "_id" | "username" | "displayName" | "email" | "avatar">;
export type MemberProfile = {
  member: Pick<User, "_id" | "username" | "displayName" | "avatar" | "createdAt">;
  listings: Listing[];
};

export type ListingType = "rent" | "sale";

export const PROPERTY_TYPES = ["apartment", "house", "villa", "studio"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];
export const TENANT_TYPES = ["any", "family", "bachelors", "company"] as const;
export const POSSESSION_STATUSES = ["ready", "under-construction"] as const;
export const PROPERTY_AGES = ["new", "under-5", "5-10", "10-plus"] as const;

export type Listing = {
  _id: string;
  title: string;
  description: string;
  address: string;
  type: ListingType;
  price: number;
  offer: boolean;
  discountPrice: number;
  bedrooms: number;
  bathrooms: number;
  furnished: boolean;
  parking: boolean;
  images: string[];
  propertyType?: PropertyType;
  area?: number;
  deposit?: number;
  maintenance?: number;
  availableFrom?: string;
  preferredTenants?: (typeof TENANT_TYPES)[number];
  negotiable?: boolean;
  possession?: (typeof POSSESSION_STATUSES)[number];
  propertyAge?: (typeof PROPERTY_AGES)[number];
  owner: string;
  createdAt: string;
  updatedAt: string;
};

export type ListingInput = Omit<Listing, "_id" | "owner" | "createdAt" | "updatedAt" | "propertyType" | "area" | "availableFrom"> &
  Required<Pick<Listing, "propertyType" | "area">> & { availableFrom?: string | null };

export type ListingSort = "newest" | "oldest" | "price_asc" | "price_desc";

export type ListingSearchParams = {
  q: string;
  type: "all" | ListingType;
  offer: boolean;
  furnished: boolean;
  parking: boolean;
  propertyType: "all" | PropertyType;
  tenants?: "family";
  sort: ListingSort;
};

export type ListingSearchResponse = {
  listings: Listing[];
  page: number;
  hasMore: boolean;
};

export type CityStat = { city: string; count: number; image: string };

type EnquiryListing = Pick<Listing, "_id" | "title" | "images" | "address" | "type" | "price" | "offer" | "discountPrice">;

export type Enquiry = {
  _id: string;
  message: string;
  phone?: string;
  readAt?: string;
  createdAt: string;
  /** null if the listing was deleted */
  listing: EnquiryListing | null;
};

export type ReceivedEnquiry = Enquiry & { from: PublicUser | null };
export type SentEnquiry = Enquiry & { to: Pick<PublicUser, "_id" | "username" | "displayName" | "avatar"> | null };
