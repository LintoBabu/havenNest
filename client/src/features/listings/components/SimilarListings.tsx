import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { cityOf } from "@/lib/utils";
import type { Listing } from "@/types/api";
import { toSearchQuery } from "../listing-search";
import { useListingPreview } from "../listings.api";
import { ListingCard, ListingCardSkeleton, ListingGrid } from "./ListingCard";

/** "More homes in <city>": same city first, falling back to the same type anywhere. */
export function SimilarListings({ listing }: { listing: Listing }) {
  const city = cityOf(listing.address);
  const inCity = useListingPreview({ q: city }, 5);
  const sameType = useListingPreview({ type: listing.type }, 5);

  const others = (list?: Listing[]) => (list ?? []).filter((l) => l._id !== listing._id);
  const nearby = others(inCity.data);
  const useCity = nearby.length >= 2;
  const items = (useCity ? nearby : others(sameType.data)).slice(0, 4);
  const loading = inCity.isPending || (!useCity && sameType.isPending);

  if (!loading && items.length === 0) return null;

  const title = useCity ? `More homes in ${city}` : `More homes ${listing.type === "rent" ? "for rent" : "for sale"}`;
  const query = useCity ? toSearchQuery({ q: city }) : toSearchQuery({ type: listing.type });

  return (
    <section className="mt-16 border-t border-zinc-200 pt-10 dark:border-zinc-800">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        <Link to={`/search?${query}`} className="group flex items-center gap-1 text-sm font-medium text-brand-700 dark:text-brand-400">
          View all <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </Link>
      </div>
      <ListingGrid>
        {loading
          ? Array.from({ length: 4 }, (_, i) => <ListingCardSkeleton key={i} />)
          : items.map((l) => <ListingCard key={l._id} listing={l} />)}
      </ListingGrid>
    </section>
  );
}
