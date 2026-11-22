import { Link } from "react-router";
import { Heart } from "lucide-react";
import { buttonClasses } from "@/components/ui/button-styles";
import { EmptyState } from "@/components/ui/Feedback";
import { ListingCard, ListingCardSkeleton, ListingGrid } from "@/features/listings/components/ListingCard";
import { useSavedListings } from "@/features/saved/saved.api";

export function SavedHomes() {
  const { data: listings, isPending, error } = useSavedListings();

  if (error) return <p className="text-red-600">{error.message}</p>;
  if (isPending) {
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
        icon={<Heart className="size-6" />}
        title="No saved homes yet"
        description="Tap the ♥ on any home to keep it here and compare later."
        action={
          <Link to="/search" className={buttonClasses()}>
            Explore homes
          </Link>
        }
      />
    );
  }
  return (
    <ListingGrid>
      {listings.map((listing) => (
        <ListingCard key={listing._id} listing={listing} />
      ))}
    </ListingGrid>
  );
}
