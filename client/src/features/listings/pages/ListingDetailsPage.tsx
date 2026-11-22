import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Armchair, Bath, BedDouble, Car, ChevronRight, Clock, House, MapPin, MessageCircle, Pencil, Ruler, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { buttonClasses } from "@/components/ui/button-styles";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { useCurrentUser } from "@/features/auth/auth.store";
import { SaveButton } from "@/features/saved/SaveButton";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cityOf, formatPrice, plural, postedAgo } from "@/lib/utils";
import type { Listing } from "@/types/api";
import { ContactOwner } from "../components/ContactOwner";
import { EmiCalculator } from "../components/EmiCalculator";
import { ImageGallery } from "../components/ImageGallery";
import { ListingPrice } from "../components/ListingCard";
import { ShareButton } from "../components/ShareButton";
import { SimilarListings } from "../components/SimilarListings";
import { formatArea, POSSESSION_LABELS, PROPERTY_AGE_LABELS, PROPERTY_TYPE_LABELS, TENANT_LABELS } from "../listing-details";
import { useDeleteListing, useListing } from "../listings.api";

function DetailsSkeleton() {
  return (
    <div className="container-page py-8">
      <Skeleton className="h-[480px] w-full" />
      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}

function OwnerActions({ listing }: { listing: Listing }) {
  const navigate = useNavigate();
  const deleteListing = useDeleteListing();
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-zinc-500">This is your listing.</p>
      <Link to={`/listings/${listing._id}/edit`} className={buttonClasses({ size: "lg" })}>
        <Pencil className="size-4" /> Edit listing
      </Link>
      <Button variant="danger-ghost" onClick={() => setConfirmDelete(true)}>
        <Trash2 className="size-4" /> Delete listing
      </Button>
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this listing?"
        description={<>“{listing.title}” will be removed for good. This can&apos;t be undone.</>}
        confirmLabel="Delete listing"
        loading={deleteListing.isPending}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() =>
          deleteListing.mutate(listing._id, {
            onSuccess: () => {
              toast.success("Listing deleted");
              navigate("/profile#listings");
            },
            onError: (err) => toast.error(err.message),
          })
        }
      />
    </div>
  );
}

function ListingTerms({ listing }: { listing: Listing }) {
  const isRental = listing.type === "rent";
  const terms = isRental
    ? [
        { label: "Security deposit", value: listing.deposit != null && formatPrice(listing.deposit) },
        { label: "Monthly maintenance", value: listing.maintenance != null && (listing.maintenance === 0 ? "Included in rent" : formatPrice(listing.maintenance)) },
        { label: "Available from", value: listing.availableFrom && (
          <time dateTime={listing.availableFrom.slice(0, 10)}>
            {new Date(listing.availableFrom).toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "UTC" })}
          </time>
        ) },
        { label: "Preferred tenants", value: listing.preferredTenants && TENANT_LABELS[listing.preferredTenants] },
      ]
    : [
        { label: "Possession status", value: listing.possession && POSSESSION_LABELS[listing.possession] },
        { label: "Property age", value: listing.propertyAge && PROPERTY_AGE_LABELS[listing.propertyAge] },
        { label: "Price negotiable", value: listing.negotiable != null && (listing.negotiable ? "Yes" : "No") },
      ];
  const visibleTerms = terms.filter(({ value }) => value);
  if (visibleTerms.length === 0) return null;

  return (
    <section>
      <h2 className="text-xl font-semibold">{isRental ? "Rental details" : "Sale details"}</h2>
      <dl className="mt-3 grid grid-cols-2 gap-4 rounded-2xl bg-surface p-4 ring-1 ring-stroke/65 dark:bg-zinc-900 dark:ring-zinc-800">
        {visibleTerms.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-sm text-zinc-500">{label}</dt>
            <dd className="mt-1 text-sm font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function ListingDetailsPage() {
  const { id = "" } = useParams();
  const user = useCurrentUser();
  const { data: listing, isPending, error } = useListing(id);

  useDocumentTitle(listing?.title);

  if (isPending) return <DetailsSkeleton />;
  if (error) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<MapPin className="size-6" />}
          title="Listing not found"
          description="It may have been removed by its owner."
          action={
            <Link to="/search" className={buttonClasses()}>
              Browse other homes
            </Link>
          }
        />
      </div>
    );
  }

  const isOwner = user?._id === listing.owner;
  const savings = listing.price - listing.discountPrice;
  const city = cityOf(listing.address);
  const typeLabel = listing.type === "rent" ? "For rent" : "For sale";

  const facts = [
    ...(listing.propertyType ? [{ icon: House, label: PROPERTY_TYPE_LABELS[listing.propertyType] }] : []),
    ...(listing.area != null ? [{ icon: Ruler, label: formatArea(listing.area) }] : []),
    { icon: BedDouble, label: plural(listing.bedrooms, "bedroom") },
    { icon: Bath, label: plural(listing.bathrooms, "bathroom") },
    { icon: Car, label: listing.parking ? "Parking spot" : "No parking" },
    { icon: Armchair, label: listing.furnished ? "Furnished" : "Unfurnished" },
  ];

  const contact = isOwner ? (
    <OwnerActions listing={listing} />
  ) : user ? (
    <ContactOwner listing={listing} />
  ) : (
    <Link to="/sign-in" state={{ from: `/listings/${listing._id}` }} className={buttonClasses({ size: "lg" })}>
      Sign in to contact the owner
    </Link>
  );

  return (
    <div className="container-page py-6 pb-28 lg:pb-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-sm text-zinc-500">
        <Link to="/search" className="hover:text-zinc-900 dark:hover:text-white">Explore</Link>
        <ChevronRight className="size-4" />
        <Link to={`/search?type=${listing.type}`} className="hover:text-zinc-900 dark:hover:text-white">{typeLabel}</Link>
        <ChevronRight className="size-4" />
        <Link to={`/search?q=${encodeURIComponent(city)}`} className="hover:text-zinc-900 dark:hover:text-white">{city}</Link>
      </nav>

      <ImageGallery images={listing.images} title={listing.title} />

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <div className="flex flex-col gap-8 lg:col-span-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{typeLabel}</Badge>
              {listing.offer && savings > 0 && <Badge tone="amber">Save {formatPrice(savings)}</Badge>}
              <span className="flex items-center gap-1 text-xs text-zinc-500">
                <Clock className="size-3.5" /> Posted {postedAgo(listing.createdAt)}
              </span>
            </div>
            <div className="mt-3 flex items-start justify-between gap-4">
              <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{listing.title}</h1>
              <div className="flex shrink-0 gap-2">
                <SaveButton listingId={listing._id} variant="button" />
                <ShareButton title={listing.title} />
              </div>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-zinc-500">
              <MapPin className="size-4" /> {listing.address}
            </p>
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {facts.map(({ icon: Icon, label }) => (
              <li key={label} className="flex flex-col gap-2 rounded-2xl bg-surface p-4 ring-1 ring-stroke/65 dark:bg-zinc-900 dark:ring-zinc-800">
                <Icon className="size-5 text-brand-600 dark:text-brand-400" />
                <span className="text-sm font-medium">{label}</span>
              </li>
            ))}
          </ul>

          <section>
            <h2 className="text-xl font-semibold">About this home</h2>
            <p className="mt-3 leading-relaxed whitespace-pre-line text-zinc-700 dark:text-zinc-300">{listing.description}</p>
          </section>

          <ListingTerms listing={listing} />

          {listing.type === "sale" && <EmiCalculator price={listing.offer ? listing.discountPrice : listing.price} />}
        </div>

        <aside id="contact" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
          <Card className="flex flex-col gap-5 p-6 shadow-sm">
            <ListingPrice listing={listing} className="text-2xl" />
            {contact}
          </Card>
        </aside>
      </div>

      <SimilarListings listing={listing} />

      {/* Phones: price and the main action stay reachable while scrolling */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stroke/70 bg-surface/95 px-4 py-3 backdrop-blur-xl lg:hidden dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="flex items-center justify-between gap-3">
          <ListingPrice listing={listing} short className="text-lg" />
          {!isOwner && (
            <a href="#contact" className={buttonClasses({ size: "md" })}>
              <MessageCircle className="size-4" /> Contact owner
            </a>
          )}
          {isOwner && (
            <Link to={`/listings/${listing._id}/edit`} className={buttonClasses({ size: "md" })}>
              <Pencil className="size-4" /> Edit
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
