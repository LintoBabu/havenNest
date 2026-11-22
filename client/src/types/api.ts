/** Shapes returned by the HavenNest API. */

export type User = {
  _id: string;
  username: string;
  email: string;
  avatar: string;
  createdAt: string;
  updatedAt: string;
};

export type PublicUser = Pick<User, "_id" | "username" | "email" | "avatar">;

export type ListingType = "rent" | "sale";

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
  owner: string;
  createdAt: string;
  updatedAt: string;
};

export type ListingInput = Omit<Listing, "_id" | "owner" | "createdAt" | "updatedAt">;

export type ListingSort = "newest" | "oldest" | "price_asc" | "price_desc";

export type ListingSearchParams = {
  q: string;
  type: "all" | ListingType;
  offer: boolean;
  furnished: boolean;
  parking: boolean;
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
export type SentEnquiry = Enquiry & { to: Pick<PublicUser, "_id" | "username" | "avatar"> | null };
