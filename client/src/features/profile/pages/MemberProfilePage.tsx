import { useParams } from "react-router";
import { House, UserRound } from "lucide-react";
import { EmptyState, Spinner } from "@/components/ui/Feedback";
import { ListingCard, ListingGrid } from "@/features/listings/components/ListingCard";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { ProfileHeader } from "../components/ProfileHeader";
import { useMemberProfile } from "../profile.api";

export default function MemberProfilePage() {
  const { id = "" } = useParams();
  const { data, isPending, error } = useMemberProfile(id);
  useDocumentTitle(data?.member.displayName || data?.member.username || "Member profile");

  if (isPending) return <Spinner label="Loading member profile" />;
  if (error) {
    return (
      <div className="container-page py-12">
        <EmptyState icon={<UserRound className="size-6" />} title="Profile unavailable" description={error.message} />
      </div>
    );
  }

  return (
    <div className="container-page flex flex-col gap-6 py-8">
      <ProfileHeader user={data.member} />
      <section aria-label="Member listings">
        <h2 className="mb-4 text-xl font-semibold">Listings</h2>
        {data.listings.length ? (
          <ListingGrid>
            {data.listings.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
          </ListingGrid>
        ) : (
          <EmptyState icon={<House className="size-6" />} title="No listings yet" />
        )}
      </section>
    </div>
  );
}
