import { infiniteQueryOptions, keepPreviousData } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { PROPERTY_TYPES, type ListingSearchParams, type ListingSearchResponse, type ListingSort } from "@/types/api";

const PAGE_SIZE = 12;
const SORTS: ListingSort[] = ["newest", "oldest", "price_asc", "price_desc"];

/** Normalize URL filters once for both prefetching and displaying results. */
export function readListingSearchParams(params: URLSearchParams): ListingSearchParams {
  const type = params.get("type");
  const propertyType = params.get("propertyType");
  const tenants = params.get("tenants") === "family" ? "family" : undefined;
  const sort = params.get("sort") as ListingSort | null;
  return {
    q: params.get("q") ?? "",
    type: tenants ? "rent" : type === "rent" || type === "sale" ? type : "all",
    offer: params.get("offer") === "true",
    furnished: params.get("furnished") === "true",
    parking: params.get("parking") === "true",
    propertyType: PROPERTY_TYPES.find((value) => value === propertyType) ?? "all",
    tenants,
    sort: sort && SORTS.includes(sort) ? sort : "newest",
  };
}

/** Turns search params into a query string, leaving out defaults so URLs stay short. */
export function toSearchQuery(params: Partial<ListingSearchParams>, extra: Record<string, string | number> = {}) {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.type && params.type !== "all") qs.set("type", params.type);
  for (const key of ["offer", "furnished", "parking"] as const) if (params[key]) qs.set(key, "true");
  if (params.propertyType && params.propertyType !== "all") qs.set("propertyType", params.propertyType);
  if (params.tenants) qs.set("tenants", params.tenants);
  if (params.sort && params.sort !== "newest") qs.set("sort", params.sort);
  for (const [key, value] of Object.entries(extra)) qs.set(key, String(value));
  return qs.toString();
}

export const listingSearchKey = (params: Partial<ListingSearchParams>) => ["listings", "search", params] as const;

export function searchListings(params: Partial<ListingSearchParams>, page: number, limit = PAGE_SIZE, signal?: AbortSignal) {
  return apiRequest<ListingSearchResponse>(`/listings?${toSearchQuery(params, { page, limit })}`, { signal });
}

export function listingSearchOptions(params: Partial<ListingSearchParams>) {
  return infiniteQueryOptions({
    queryKey: listingSearchKey(params),
    queryFn: ({ pageParam, signal }) => searchListings(params, pageParam, PAGE_SIZE, signal),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
  });
}
