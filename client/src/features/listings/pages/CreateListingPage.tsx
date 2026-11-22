import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { ListingForm } from "../components/ListingForm";
import { EMPTY_LISTING } from "../listing.schema";
import { useCreateListing } from "../listings.api";

export default function CreateListingPage() {
  useDocumentTitle("List your property");
  const navigate = useNavigate();
  const createListing = useCreateListing();

  return (
    <div className="container-page max-w-5xl py-10">
      <h1 className="text-3xl font-semibold tracking-tight">List your property</h1>
      <p className="mt-1 text-zinc-500">It only takes a few minutes. You can edit it any time.</p>
      <div className="mt-8">
        <ListingForm
          defaultValues={EMPTY_LISTING}
          submitLabel="Publish listing"
          onSubmit={async (values) => {
            try {
              const listing = await createListing.mutateAsync({ ...values, discountPrice: values.offer ? values.discountPrice : 0 });
              toast.success("Your listing is live!");
              navigate(`/listings/${listing._id}`);
            } catch (err) {
              toast.error((err as Error).message);
            }
          }}
        />
      </div>
    </div>
  );
}
