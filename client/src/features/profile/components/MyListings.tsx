import { useState } from "react";
import { Link } from "react-router";
import { House, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { buttonClasses } from "@/components/ui/button-styles";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/Feedback";
import { ListingCard, ListingCardSkeleton, ListingGrid } from "@/features/listings/components/ListingCard";
import { useDeleteListing } from "@/features/listings/listings.api";
import { cn } from "@/lib/utils";
import type { Listing } from "@/types/api";

/** The owner's listings with edit/delete actions under each card. */
export function MyListings({ listings, error }: { listings?: Listing[]; error?: Error | null }) {
  const deleteListing = useDeleteListing();
  const [toDelete, setToDelete] = useState<Listing | null>(null);

  if (error) return <p className="text-red-600">{error.message}</p>;
  if (!listings) {
    return (
      <ListingGrid>
        {Array.from({ length: 4 }, (_, i) => (
          <ListingCardSkeleton key={i} />
        ))}
      </ListingGrid>
    );
  }
  if (listings.length === 0) {
    return (
      <EmptyState
        icon={<House className="size-6" />}
        title="No listings yet"
        description="Share your home with people looking for a place to live. It takes a few minutes."
        action={
          <Link to="/listings/new" className={buttonClasses()}>
            Create your first listing
          </Link>
        }
      />
    );
  }

  return (
    <>
      <ListingGrid>
        {listings.map((listing) => (
          <div key={listing._id} className="flex flex-col gap-2">
            <ListingCard listing={listing} />
            <div className="flex gap-2">
              <Link to={`/listings/${listing._id}/edit`} className={cn(buttonClasses({ size: "sm", variant: "secondary" }), "flex-1")}>
                <Pencil className="size-4" /> Edit
              </Link>
              <Button size="sm" variant="danger-ghost" className="flex-1" onClick={() => setToDelete(listing)}>
                <Trash2 className="size-4" /> Delete
              </Button>
            </div>
          </div>
        ))}
      </ListingGrid>
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this listing?"
        description={<>“{toDelete?.title}” will be removed for good.</>}
        confirmLabel="Delete listing"
        loading={deleteListing.isPending}
        onClose={() => setToDelete(null)}
        onConfirm={() =>
          toDelete &&
          deleteListing.mutate(toDelete._id, {
            onSuccess: () => {
              toast.success("Listing deleted");
              setToDelete(null);
            },
            onError: (err) => toast.error(err.message),
          })
        }
      />
    </>
  );
}
