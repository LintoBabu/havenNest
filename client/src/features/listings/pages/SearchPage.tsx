import { useSearchParams } from "react-router";
import { useInfiniteQuery } from "@tanstack/react-query";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import type { ListingSearchParams } from "@/types/api";
import { ListingCard, ListingCardSkeleton, ListingGrid } from "../components/ListingCard";
import { SearchFilters } from "../components/SearchFilters";
import { listingSearchOptions, readListingSearchParams, toSearchQuery } from "../listing-search";

export default function SearchPage() {
  const [urlParams, setUrlParams] = useSearchParams();
  const filters = readListingSearchParams(urlParams);
  const { data, isPending, isPlaceholderData, isError, error, refetch, fetchNextPage, isFetchingNextPage } =
    useInfiniteQuery(listingSearchOptions(filters));

  useDocumentTitle(filters.q ? `“${filters.q}”` : "Explore homes");

  // Build from the live address bar (not this render's copy) so quick successive changes all combine
  const update = (patch: Partial<ListingSearchParams>) => {
    const latest = readListingSearchParams(new URLSearchParams(window.location.search));
    setUrlParams(new URLSearchParams(toSearchQuery({ ...latest, ...patch })), { replace: true });
  };

  const listings = data?.pages.flatMap((p) => p.listings) ?? [];
  const hasMore = data?.pages.at(-1)?.hasMore;
  const resultsStatus = isPending
    ? "Searching…"
    : isPlaceholderData
      ? "Updating results…"
      : isError
        ? "Could not load homes"
        : `${listings.length}${hasMore ? "+" : ""} ${listings.length === 1 ? "home" : "homes"} found`;
  const heading = filters.q
    ? `Results for “${filters.q}”`
    : filters.type === "rent"
      ? "Homes for rent"
      : filters.type === "sale"
        ? "Homes for sale"
        : "Explore all homes";

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{heading}</h1>
      <p role="status" className="mt-1 text-zinc-500">{resultsStatus}</p>

      <div className="sticky top-16 z-30 -mx-4 mt-6 bg-zinc-50/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 dark:bg-zinc-950/90">
        <SearchFilters value={filters} onChange={update} onReset={() => setUrlParams({}, { replace: true })} />
      </div>

      <div className="mt-4" aria-busy={isPending || isPlaceholderData}>
        {isPending ? (
          <ListingGrid>
            {Array.from({ length: 8 }, (_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </ListingGrid>
        ) : isError ? (
          <EmptyState
            icon={<SearchX className="size-6" />}
            title="Something went wrong"
            description={error.message}
            action={<Button onClick={() => refetch()}>Try again</Button>}
          />
        ) : listings.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-6" />}
            title={isPlaceholderData ? "No homes matched the previous search" : "No homes match your search"}
            description="Try removing a filter or searching for a different area."
            action={
              <Button variant="secondary" onClick={() => setUrlParams({}, { replace: true })}>
                Clear all filters
              </Button>
            }
          />
        ) : (
          <>
            <ListingGrid>
              {listings.map((listing, i) => (
                <ListingCard key={listing._id} listing={listing} eager={i === 0} />
              ))}
            </ListingGrid>
            {hasMore && (
              <div className="mt-10 flex justify-center">
                <Button variant="secondary" size="lg" loading={isFetchingNextPage} disabled={isPlaceholderData} onClick={() => fetchNextPage()}>
                  Load more homes
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
