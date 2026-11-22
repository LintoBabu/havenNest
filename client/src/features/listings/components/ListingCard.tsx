import { Link } from "react-router";
import { Bath, BedDouble, MapPin } from "lucide-react";
import { Badge, Skeleton } from "@/components/ui/Feedback";
import { formatPrice } from "@/lib/utils";
import type { Listing } from "@/types/api";

export function ListingPrice({ listing, className }: { listing: Listing; className?: string }) {
  const current = listing.offer ? listing.discountPrice : listing.price;
  return (
    <p className={className}>
      <span className="font-semibold">{formatPrice(current)}</span>
      {listing.type === "rent" && <span className="text-zinc-500"> / month</span>}
      {listing.offer && <span className="ml-2 text-sm text-zinc-400 line-through">{formatPrice(listing.price)}</span>}
    </p>
  );
}

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      to={`/listings/${listing._id}`}
      className="group animate-fade-in flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-zinc-200/80 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-zinc-900/5 dark:bg-zinc-900 dark:ring-zinc-800"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <img
          src={listing.images[0]}
          alt=""
          loading="lazy"
          className="size-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <Badge>{listing.type === "rent" ? "For rent" : "For sale"}</Badge>
          {listing.offer && <Badge tone="amber">Offer</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-1 font-semibold tracking-tight">{listing.title}</h3>
        <p className="flex items-center gap-1 text-sm text-zinc-500">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{listing.address}</span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <ListingPrice listing={listing} />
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
    <div className="overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:ring-zinc-800">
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
