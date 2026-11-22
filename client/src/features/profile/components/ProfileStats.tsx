import { Building2, House, KeyRound, Tag } from "lucide-react";
import { Link } from "react-router";
import { Skeleton } from "@/components/ui/Feedback";
import { cn } from "@/lib/utils";
import type { Listing } from "@/types/api";
import { listingFilters, listingFilterTarget, type ListingFilter } from "../listing-filters";

const STATS = [
  { filter: "all", icon: House },
  { filter: "rent", icon: KeyRound },
  { filter: "sale", icon: Building2 },
  { filter: "offers", icon: Tag },
] as const;

/** At-a-glance numbers about the owner's listings. */
export function ProfileStats({ listings, activeFilter }: { listings?: Listing[]; activeFilter?: ListingFilter }) {
  if (!listings) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {STATS.map(({ filter, icon: Icon }) => {
        const { label, matches } = listingFilters[filter];
        const count = listings.filter(matches).length;
        const active = filter === activeFilter;
        return (
          <Link
            key={filter}
            to={listingFilterTarget(filter)}
            aria-current={active || undefined}
            className={cn(
              "flex items-center gap-3 rounded-2xl p-3 ring-1 transition sm:gap-4 sm:p-5",
              active
                ? "bg-brand-50 ring-brand-400 dark:bg-brand-950/60 dark:ring-brand-700"
                : "bg-surface ring-stroke/65 hover:ring-brand-400 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:ring-brand-700",
            )}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-800 sm:size-11 dark:bg-brand-950 dark:text-brand-300">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-2xl font-semibold tabular-nums">{count}</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{label}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
