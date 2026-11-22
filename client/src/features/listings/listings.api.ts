import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { Listing, ListingInput, ListingSearchParams, ListingSearchResponse, PublicUser } from "@/types/api";

export const PAGE_SIZE = 12;

export const listingKeys = {
  all: ["listings"] as const,
  search: (params: Partial<ListingSearchParams>) => ["listings", "search", params] as const,
  detail: (id: string) => ["listings", "detail", id] as const,
  byOwner: (ownerId: string) => ["listings", "owner", ownerId] as const,
};

/** Turns search params into a query string, leaving out defaults so URLs stay short. */
export function toSearchQuery(params: Partial<ListingSearchParams>, extra: Record<string, string | number> = {}) {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.type && params.type !== "all") qs.set("type", params.type);
  for (const key of ["offer", "furnished", "parking"] as const) if (params[key]) qs.set(key, "true");
  if (params.sort && params.sort !== "newest") qs.set("sort", params.sort);
  for (const [k, v] of Object.entries(extra)) qs.set(k, String(v));
  return qs.toString();
}

export const listingsApi = {
  search: (params: Partial<ListingSearchParams>, page = 1, limit = PAGE_SIZE) =>
    apiRequest<ListingSearchResponse>(`/listings?${toSearchQuery(params, { page, limit })}`),
  get: (id: string) => apiRequest<Listing>(`/listings/${id}`),
  create: (body: ListingInput) => apiRequest<Listing>("/listings", { method: "POST", body }),
  update: (id: string, body: Partial<ListingInput>) => apiRequest<Listing>(`/listings/${id}`, { method: "PATCH", body }),
  remove: (id: string) => apiRequest<void>(`/listings/${id}`, { method: "DELETE" }),
  byOwner: (ownerId: string) => apiRequest<Listing[]>(`/users/${ownerId}/listings`),
  owner: (ownerId: string) => apiRequest<PublicUser>(`/users/${ownerId}`),
};

/** Paged search with "load more". */
export function useListingSearch(params: Partial<ListingSearchParams>) {
  return useInfiniteQuery({
    queryKey: listingKeys.search(params),
    queryFn: ({ pageParam }) => listingsApi.search(params, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
  });
}

/** A small, fixed list of listings (used for the home page rows). */
export function useListingPreview(params: Partial<ListingSearchParams>, limit = 4) {
  return useQuery({
    queryKey: [...listingKeys.search(params), "preview", limit],
    queryFn: () => listingsApi.search(params, 1, limit),
    select: (data) => data.listings,
  });
}

export const useListing = (id: string) =>
  useQuery({ queryKey: listingKeys.detail(id), queryFn: () => listingsApi.get(id) });

export const useOwnerListings = (ownerId: string) =>
  useQuery({ queryKey: listingKeys.byOwner(ownerId), queryFn: () => listingsApi.byOwner(ownerId) });

export const useListingOwner = (ownerId: string, enabled: boolean) =>
  useQuery({ queryKey: ["users", ownerId], queryFn: () => listingsApi.owner(ownerId), enabled });

export function useCreateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: listingsApi.create,
    onSuccess: (listing) => {
      queryClient.setQueryData(listingKeys.detail(listing._id), listing);
      return queryClient.invalidateQueries({ queryKey: listingKeys.all });
    },
  });
}

export function useUpdateListing(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<ListingInput>) => listingsApi.update(id, body),
    onSuccess: (listing) => {
      queryClient.setQueryData(listingKeys.detail(id), listing);
      return queryClient.invalidateQueries({ queryKey: listingKeys.all });
    },
  });
}

export function useDeleteListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: listingsApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listingKeys.all }),
  });
}
