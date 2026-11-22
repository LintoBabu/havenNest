import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { FaBath, FaBed, FaChair, FaChevronLeft, FaChevronRight, FaMapMarkerAlt, FaParking, FaShare } from "react-icons/fa";
import Contact from "../components/Contact";
import Spinner from "../components/Spinner";
import { api } from "../lib/api";
import { effectivePrice, formatPrice, plural } from "../lib/format";

function Gallery({ images, name }) {
  const [index, setIndex] = useState(0);
  const go = (step) => setIndex((i) => (i + step + images.length) % images.length);

  return (
    <div className="relative h-[300px] sm:h-[450px] bg-slate-300">
      <img src={images[index]} alt={`${name}, photo ${index + 1}`} className="h-full w-full object-cover" />
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous photo"
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-3"
          >
            <FaChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next photo"
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-3"
          >
            <FaChevronRight />
          </button>
          <span className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded">
            {index + 1} / {images.length}
          </span>
        </>
      )}
    </div>
  );
}

export default function Listing() {
  const { listingId } = useParams();
  const { currentUser } = useSelector((state) => state.user);
  const [listing, setListing] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showContact, setShowContact] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setListing(null);
    setError(null);
    api(`/listing/get/${listingId}`)
      .then((data) => !cancelled && setListing(data))
      .catch((err) => !cancelled && setError(err.status === 404 ? "This listing doesn't exist." : err.message));
    return () => {
      cancelled = true;
    };
  }, [listingId]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard can be blocked; ignore */
    }
  };

  if (error) {
    return (
      <main className="text-center py-20 px-3">
        <p className="text-xl text-slate-700">{error}</p>
        <Link to="/search" className="text-blue-700 underline mt-4 inline-block">
          Browse other listings
        </Link>
      </main>
    );
  }
  if (!listing) return <Spinner />;

  const isOwner = currentUser?._id === listing.userRef;
  const savings = listing.regularPrice - listing.discountPrice;

  return (
    <main>
      <div className="relative">
        <Gallery images={listing.imageUrls} name={listing.name} />
        <button
          type="button"
          onClick={handleShare}
          aria-label="Copy link"
          className="absolute top-4 right-4 z-10 rounded-full w-12 h-12 flex justify-center items-center bg-slate-100 shadow"
        >
          <FaShare className="text-slate-500" />
        </button>
        {copied && (
          <p className="absolute top-20 right-4 z-10 rounded-md bg-slate-100 p-2 text-sm shadow">Link copied!</p>
        )}
      </div>

      <div className="flex flex-col max-w-4xl mx-auto p-3 my-7 gap-4">
        <h1 className="text-2xl font-semibold">
          {listing.name} · {formatPrice(effectivePrice(listing))}
          {listing.type === "rent" && " / month"}
        </h1>
        <p className="flex items-center gap-2 text-slate-600 text-sm">
          <FaMapMarkerAlt className="text-green-700" />
          {listing.address}
        </p>
        <div className="flex gap-4">
          <span className="bg-red-900 w-full max-w-[200px] text-white text-center p-1 rounded-md">
            {listing.type === "rent" ? "For Rent" : "For Sale"}
          </span>
          {listing.offer && savings > 0 && (
            <span className="bg-green-900 w-full max-w-[200px] text-white text-center p-1 rounded-md">
              {formatPrice(savings)} off
            </span>
          )}
        </div>
        <p className="text-slate-800 whitespace-pre-line">
          <span className="font-semibold text-black">Description – </span>
          {listing.description}
        </p>
        <ul className="text-green-900 font-semibold text-sm flex flex-wrap items-center gap-4 sm:gap-6">
          <li className="flex items-center gap-1">
            <FaBed className="text-lg" /> {plural(listing.bedrooms, "bed")}
          </li>
          <li className="flex items-center gap-1">
            <FaBath className="text-lg" /> {plural(listing.bathrooms, "bath")}
          </li>
          <li className="flex items-center gap-1">
            <FaParking className="text-lg" /> {listing.parking ? "Parking spot" : "No parking"}
          </li>
          <li className="flex items-center gap-1">
            <FaChair className="text-lg" /> {listing.furnished ? "Furnished" : "Unfurnished"}
          </li>
        </ul>

        {isOwner && (
          <Link
            to={`/update-listing/${listing._id}`}
            className="bg-green-700 text-white rounded-lg uppercase hover:opacity-95 p-3 text-center"
          >
            Edit this listing
          </Link>
        )}
        {!currentUser && (
          <Link to="/signin" state={{ from: `/listing/${listing._id}` }} className="text-blue-700 underline">
            Sign in to contact the landlord
          </Link>
        )}
        {currentUser && !isOwner && !showContact && (
          <button
            type="button"
            onClick={() => setShowContact(true)}
            className="bg-slate-700 text-white rounded-lg uppercase hover:opacity-95 p-3"
          >
            Contact landlord
          </button>
        )}
        {showContact && <Contact listing={listing} />}
      </div>
    </main>
  );
}
