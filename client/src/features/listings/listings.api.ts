import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { savedKeys } from "@/features/saved/saved.api";
import type { Listing, ListingInput, ListingSearchParams, PublicUser } from "@/types/api";
import { listingSearchKey, searchListings } from "./listing-search";

export const listingKeys = {
  all: ["listings"] as const,
  search: listingSearchKey,
  detail: (id: string) => ["listings", "detail", id] as const,
  byOwner: (ownerId: string) => ["listings", "owner", ownerId] as const,
};

export const listingsApi = {
  get: (id: string) => apiRequest<Listing>(`/listings/${id}`),
  create: (body: ListingInput) => apiRequest<Listing>("/listings", { method: "POST", body }),
  update: (id: string, body: Partial<ListingInput>) => apiRequest<Listing>(`/listings/${id}`, { method: "PATCH", body }),
  remove: (id: string) => apiRequest<void>(`/listings/${id}`, { method: "DELETE" }),
  byOwner: (ownerId: string) => apiRequest<Listing[]>(`/users/${ownerId}/listings`),
  owner: (ownerId: string) => apiRequest<PublicUser>(`/users/${ownerId}`),
};

/** A small, fixed list of listings (used for the home page rows). */
export function useListingPreview(params: Partial<ListingSearchParams>, limit = 4) {
  return useQuery({
    queryKey: [...listingKeys.search(params), "preview", limit],
    queryFn: () => searchListings(params, 1, limit),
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
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: listingKeys.all }),
      queryClient.invalidateQueries({ queryKey: savedKeys.all }),
    ]),
  });
}
