import { Link } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Bath, BedDouble, Clock, MapPin } from "lucide-react";
import { Badge, Skeleton } from "@/components/ui/Feedback";
import { responsiveImage } from "@/lib/images";
import { SaveButton } from "@/features/saved/SaveButton";
import { cn, formatPrice, formatPriceShort, isNew, postedAgo } from "@/lib/utils";
import type { Listing } from "@/types/api";
import { formatArea, POSSESSION_LABELS, PROPERTY_TYPE_LABELS } from "../listing-details";
import { listingKeys } from "../listings.api";

/** Match ListingGrid's columns, page padding, gaps, and 80rem maximum width. */
const CARD_SIZES = "(min-width: 80rem) 18.0625rem, (min-width: 64rem) calc((100vw - 6.5rem) / 3), (min-width: 40rem) calc((100vw - 4.25rem) / 2), calc(100vw - 2rem)";

const preloadDetailsPage = () => void import("../pages/ListingDetailsPage");

type ListingPriceProps = {
  listing: Listing;
  className?: string;
  /** Use lakh/crore short form (₹45 L, ₹1.2 Cr), for cards where space is tight. */
  short?: boolean;
};

export function ListingPrice({ listing, className, short = false }: ListingPriceProps) {
  const format = short ? formatPriceShort : formatPrice;
  const current = listing.offer ? listing.discountPrice : listing.price;
  return (
    <p className={cn("flex items-baseline gap-2 whitespace-nowrap", className)}>
      <span className="font-semibold tracking-tight">
        {format(current)}
        {listing.type === "rent" && (
          <span className="ml-0.5 text-[0.7em] font-medium text-zinc-500" title="per month">
            /mo
          </span>
        )}
      </span>
      {listing.offer && <span className="text-[0.75em] text-zinc-400 line-through">{format(listing.price)}</span>}
    </p>
  );
}

type ListingCardProps = {
  listing: Listing;
  /** Prioritize the leading search photo. Other cards use native lazy loading. */
  eager?: boolean;
};

export function ListingCard({ listing, eager = false }: ListingCardProps) {
  const queryClient = useQueryClient();
  const property = [
    listing.propertyType && PROPERTY_TYPE_LABELS[listing.propertyType],
    listing.area != null && formatArea(listing.area),
  ].filter(Boolean).join(" · ");
  const terms = listing.type === "rent"
    ? listing.deposit != null && (listing.deposit === 0 ? "No deposit" : `${formatPriceShort(listing.deposit)} deposit`)
    : listing.possession && POSSESSION_LABELS[listing.possession];
  // On hover/focus: preload the details page code and hand it the listing we already have,
  // so opening it is instant with no loading state.
  const prefetch = () => {
    preloadDetailsPage();
    queryClient.setQueryData(listingKeys.detail(listing._id), (cached?: Listing) => cached ?? listing);
  };

  return (
    <Link
      to={`/listings/${listing._id}`}
      onPointerEnter={prefetch}
      onFocus={prefetch}
      draggable={false}
      className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 select-none ring-stroke/65 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-900/5 dark:bg-zinc-900 dark:ring-zinc-800"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <img
          {...responsiveImage(listing.images[0]!, CARD_SIZES, 960)}
          alt=""
          width={640}
          height={480}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          decoding="async"
          draggable={false}
          className="size-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <Badge>{listing.type === "rent" ? "For rent" : "For sale"}</Badge>
          {listing.offer && <Badge tone="amber">Offer</Badge>}
          {isNew(listing.createdAt) && <Badge tone="brand">New</Badge>}
        </div>
        <SaveButton listingId={listing._id} className="absolute top-3 right-3" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-1 font-semibold tracking-tight">{listing.title}</h3>
        <p className="flex items-center gap-1 text-sm text-zinc-500">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{listing.address}</span>
        </p>
        {(property || terms) && (
          <p className="flex flex-wrap gap-x-2 text-xs text-zinc-600 dark:text-zinc-400">
            {property && <span>{property}</span>}
            {terms && <span>{terms}</span>}
          </p>
        )}
        <p className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
          <Clock className="size-3.5 shrink-0" />
          <time dateTime={listing.createdAt} title={new Date(listing.createdAt).toLocaleDateString("en-IN", { dateStyle: "long" })}>
            Posted {postedAgo(listing.createdAt)}
          </time>
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <ListingPrice listing={listing} short />
          <div className="flex shrink-0 gap-3 text-xs text-zinc-500">
            <span className="flex items-center gap-1" title={`${listing.bedrooms} bedrooms`}>
              <BedDouble className="size-4" /> {listing.bedrooms}
            </span>
            <span className="flex items-center gap-1" title={`${listing.bathrooms} bathrooms`}>
              <Bath className="size-4" /> {listing.bathrooms}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-stroke/65 dark:bg-zinc-900 dark:ring-zinc-800">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-5 w-1/3" />
      </div>
    </div>
  );
}

export function ListingGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>;
}
