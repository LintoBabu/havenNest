import { useNavigate } from "react-router-dom";
import ListingForm from "../components/ListingForm";
import { api } from "../lib/api";

export default function CreateListing() {
  const navigate = useNavigate();

  const handleCreate = async (data) => {
    const listing = await api("/listing/create", { method: "POST", body: data });
    navigate(`/listing/${listing._id}`);
  };

  return (
    <ListingForm
      title="Create a Listing"
      submitLabel="Create listing"
      busyLabel="Creating..."
      onSubmit={handleCreate}
    />
  );
}
