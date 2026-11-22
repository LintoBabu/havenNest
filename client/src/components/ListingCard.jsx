import { Link } from "react-router-dom";
import { MdLocationOn } from "react-icons/md";
import { effectivePrice, formatPrice, plural } from "../lib/format";

export default function ListingCard({ listing }) {
  return (
    <div className="bg-white shadow-md hover:shadow-lg transition-shadow overflow-hidden rounded-lg w-full sm:w-[330px]">
      <Link to={`/listing/${listing._id}`}>
        <img
          src={listing.imageUrls[0]}
          alt={listing.name}
          loading="lazy"
          className="h-[220px] w-full object-cover hover:scale-105 transition-transform duration-300"
        />
        <div className="p-3 flex flex-col gap-2">
          <p className="truncate text-lg font-semibold text-slate-700">{listing.name}</p>
          <div className="flex items-center gap-1">
            <MdLocationOn className="h-4 w-4 text-green-700 shrink-0" />
            <p className="text-sm text-gray-600 truncate">{listing.address}</p>
          </div>
          <p className="text-sm text-gray-600 line-clamp-2">{listing.description}</p>
          <p className="text-slate-500 font-semibold">
            {formatPrice(effectivePrice(listing))}
            {listing.type === "rent" && " / month"}
            {listing.offer && (
              <span className="ml-2 text-xs text-green-700 line-through font-normal">
                {formatPrice(listing.regularPrice)}
              </span>
            )}
          </p>
          <div className="text-slate-700 flex gap-4 text-xs font-bold">
            <span>{plural(listing.bedrooms, "bed")}</span>
            <span>{plural(listing.bathrooms, "bath")}</span>
          </div>
        </div>
      </Link>
    </div>
  );
}
