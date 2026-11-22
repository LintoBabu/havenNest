import type { Listing } from "@/types/api";

export const listingFilters = {
  all: { label: "Total listings", heading: "All listings", matches: () => true },
  rent: { label: "For rent", heading: "Listings for rent", matches: (listing: Listing) => listing.type === "rent" },
  sale: { label: "For sale", heading: "Listings for sale", matches: (listing: Listing) => listing.type === "sale" },
  offers: { label: "Active offers", heading: "Listings with active offers", matches: (listing: Listing) => listing.offer },
};

export type ListingFilter = keyof typeof listingFilters;

export function readListingFilter(search: string): ListingFilter {
  const filter = new URLSearchParams(search).get("listingFilter");
  return filter === "rent" || filter === "sale" || filter === "offers" ? filter : "all";
}

export function listingFilterTarget(filter: ListingFilter) {
  return { pathname: "/profile", search: filter === "all" ? "" : `?listingFilter=${filter}`, hash: "#listings" };
}
