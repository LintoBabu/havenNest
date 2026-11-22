import { Link, useNavigate, useParams } from "react-router";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import type { DefaultValues } from "react-hook-form";
import { buttonClasses } from "@/components/ui/button-styles";
import { EmptyState, Spinner } from "@/components/ui/Feedback";
import { useCurrentUser } from "@/features/auth/auth.store";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { ListingForm } from "../components/ListingForm";
import type { ListingFormValues } from "../listing.schema";
import { useListing, useUpdateListing } from "../listings.api";

export default function EditListingPage() {
  const { id = "" } = useParams();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const { data: listing, isPending, error } = useListing(id);
  const updateListing = useUpdateListing(id);
  useDocumentTitle("Edit listing");

  if (isPending) return <Spinner label="Loading listing" />;
  if (error || listing.owner !== user?._id) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<Lock className="size-6" />}
          title={error ? "Listing not found" : "You can only edit your own listings"}
          action={
            <Link to="/profile#listings" className={buttonClasses()}>
              Go to your listings
            </Link>
          }
        />
      </div>
    );
  }

  const defaultValues: DefaultValues<ListingFormValues> = {
    title: listing.title,
    description: listing.description,
    address: listing.address,
    type: listing.type,
    price: listing.price,
    offer: listing.offer,
    discountPrice: listing.discountPrice,
    bedrooms: listing.bedrooms,
    bathrooms: listing.bathrooms,
    furnished: listing.furnished,
    parking: listing.parking,
    images: listing.images,
    propertyType: listing.propertyType,
    area: listing.area,
    ...(listing.type === "rent"
      ? {
          deposit: listing.deposit ?? 0,
          maintenance: listing.maintenance ?? 0,
          availableFrom: listing.availableFrom?.slice(0, 10),
          preferredTenants: listing.preferredTenants ?? "any",
        }
      : {
          negotiable: listing.negotiable ?? false,
          possession: listing.possession ?? "ready",
          propertyAge: listing.propertyAge ?? "new",
        }),
  };

  return (
    <div className="container-page max-w-5xl py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Edit listing</h1>
      <p className="mt-1 text-zinc-500">{listing.title}</p>
      <div className="mt-8">
        <ListingForm
          key={id}
          defaultValues={defaultValues}
          submitLabel="Save changes"
          requireChanges
          onSubmit={async (values) => {
            try {
              const body = values.type === "rent" && !values.availableFrom && listing.availableFrom
                ? { ...values, availableFrom: null }
                : values;
              await updateListing.mutateAsync(body);
              toast.success("Changes saved");
              navigate(`/listings/${id}`);
            } catch (err) {
              toast.error((err as Error).message);
            }
          }}
        />
      </div>
    </div>
  );
}
