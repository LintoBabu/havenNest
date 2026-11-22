import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import ListingForm from "../components/ListingForm";
import { EMPTY_LISTING } from "../lib/listing";
import Spinner from "../components/Spinner";
import { api } from "../lib/api";

export default function UpdateListing() {
  const { listingId } = useParams();
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api(`/listing/get/${listingId}`)
      .then((data) => {
        if (cancelled) return;
        if (data.userRef !== currentUser._id) setError("You can only edit your own listings.");
        else setListing(data);
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [listingId, currentUser._id]);

  const handleUpdate = async (data) => {
    await api(`/listing/update/${listingId}`, { method: "POST", body: data });
    navigate(`/listing/${listingId}`);
  };

  if (error) {
    return (
      <main className="p-3 max-w-lg mx-auto text-center py-20">
        <p className="text-red-600">{error}</p>
        <Link to="/profile" className="text-blue-700 underline mt-4 inline-block">
          Back to profile
        </Link>
      </main>
    );
  }
  if (!listing) return <Spinner />;

  const initialData = Object.fromEntries(
    Object.keys(EMPTY_LISTING).map((key) => [key, listing[key] ?? EMPTY_LISTING[key]])
  );

  return (
    <ListingForm
      initialData={initialData}
      title="Update Listing"
      submitLabel="Save changes"
      busyLabel="Saving..."
      onSubmit={handleUpdate}
    />
  );
}
