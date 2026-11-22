import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Armchair, Bath, BedDouble, Car, Check, Copy, MapPin, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { buttonClasses } from "@/components/ui/button-styles";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Badge, Card, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { useCurrentUser } from "@/features/auth/auth.store";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { formatPrice, plural, timeAgo } from "@/lib/utils";
import { ContactOwner } from "../components/ContactOwner";
import { ImageGallery } from "../components/ImageGallery";
import { ListingPrice } from "../components/ListingCard";
import { useDeleteListing, useListing } from "../listings.api";

function DetailsSkeleton() {
  return (
    <div className="container-page py-8">
      <Skeleton className="h-[460px] w-full" />
      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}

export default function ListingDetailsPage() {
  const { id = "" } = useParams();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const { data: listing, isPending, error } = useListing(id);
  const deleteListing = useDeleteListing();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copied, setCopied] = useState(false);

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

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success("Link copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = () =>
    deleteListing.mutate(listing._id, {
      onSuccess: () => {
        toast.success("Listing deleted");
        navigate("/profile");
      },
      onError: (err) => toast.error(err.message),
    });

  const facts = [
    { icon: BedDouble, label: plural(listing.bedrooms, "bedroom") },
    { icon: Bath, label: plural(listing.bathrooms, "bathroom") },
    { icon: Car, label: listing.parking ? "Parking spot" : "No parking" },
    { icon: Armchair, label: listing.furnished ? "Furnished" : "Unfurnished" },
  ];

  return (
    <div className="container-page animate-fade-in py-8">
      <ImageGallery images={listing.images} title={listing.title} />

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand">{listing.type === "rent" ? "For rent" : "For sale"}</Badge>
            {listing.offer && savings > 0 && <Badge tone="amber">Save {formatPrice(savings)}</Badge>}
            <span className="text-xs text-zinc-500">Listed {timeAgo(listing.createdAt)}</span>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{listing.title}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-zinc-500">
            <MapPin className="size-4" /> {listing.address}
          </p>

          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map(({ icon: Icon, label }) => (
              <li key={label} className="flex flex-col gap-2 rounded-2xl bg-white p-4 ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:ring-zinc-800">
                <Icon className="size-5 text-brand-600 dark:text-brand-400" />
                <span className="text-sm font-medium">{label}</span>
              </li>
            ))}
          </ul>

          <h2 className="mt-10 text-xl font-semibold">About this home</h2>
          <p className="mt-3 leading-relaxed whitespace-pre-line text-zinc-700 dark:text-zinc-300">{listing.description}</p>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="flex flex-col gap-5 p-6 shadow-sm">
            <ListingPrice listing={listing} className="text-2xl" />
            {isOwner ? (
              <div className="flex flex-col gap-2">
                <p className="text-sm text-zinc-500">This is your listing.</p>
                <Link to={`/listings/${listing._id}/edit`} className={buttonClasses({ size: "lg" })}>
                  <Pencil className="size-4" /> Edit listing
                </Link>
                <Button variant="danger-ghost" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="size-4" /> Delete listing
                </Button>
              </div>
            ) : user ? (
              <ContactOwner listing={listing} />
            ) : (
              <Link to="/sign-in" state={{ from: `/listings/${listing._id}` }} className={buttonClasses({ size: "lg" })}>
                Sign in to contact the owner
              </Link>
            )}
            <Button variant="secondary" onClick={copyLink}>
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />} Copy link
            </Button>
          </Card>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this listing?"
        description={<>“{listing.title}” will be removed for good. This can&apos;t be undone.</>}
        confirmLabel="Delete listing"
        loading={deleteListing.isPending}
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  );
}
