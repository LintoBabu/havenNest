import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ListingCard from "../components/ListingCard";
import Spinner from "../components/Spinner";
import { api } from "../lib/api";

const PAGE_SIZE = 9;

const DEFAULT_FILTERS = {
  searchTerm: "",
  type: "all",
  parking: false,
  furnished: false,
  offer: false,
  sort: "createdAt",
  order: "desc",
};

const SORT_OPTIONS = [
  { value: "createdAt_desc", label: "Latest" },
  { value: "createdAt_asc", label: "Oldest" },
  { value: "regularPrice_desc", label: "Price high to low" },
  { value: "regularPrice_asc", label: "Price low to high" },
];

const filtersFromUrl = (search) => {
  const params = new URLSearchParams(search);
  return {
    searchTerm: params.get("searchTerm") || "",
    type: ["rent", "sale"].includes(params.get("type")) ? params.get("type") : "all",
    parking: params.get("parking") === "true",
    furnished: params.get("furnished") === "true",
    offer: params.get("offer") === "true",
    sort: params.get("sort") === "regularPrice" ? "regularPrice" : "createdAt",
    order: params.get("order") === "asc" ? "asc" : "desc",
  };
};

const filtersToQuery = (filters) => {
  const params = new URLSearchParams();
  if (filters.searchTerm) params.set("searchTerm", filters.searchTerm);
  if (filters.type !== "all") params.set("type", filters.type);
  for (const key of ["parking", "furnished", "offer"]) if (filters[key]) params.set(key, "true");
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set("sort", filters.sort);
  if (filters.order !== DEFAULT_FILTERS.order) params.set("order", filters.order);
  return params.toString();
};

export default function Search() {
  const location = useLocation();
  const navigate = useNavigate();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState(null);

  // The URL is the single source of truth: every change of it runs a new search
  useEffect(() => {
    const urlFilters = filtersFromUrl(location.search);
    setFilters(urlFilters);
    let cancelled = false;
    setLoading(true);
    setError(null);
    api(`/listing/get?${filtersToQuery(urlFilters)}&limit=${PAGE_SIZE + 1}`)
      .then((data) => {
        if (cancelled) return;
        setHasMore(data.length > PAGE_SIZE);
        setListings(data.slice(0, PAGE_SIZE));
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [location.search]);

  const handleChange = (e) => {
    const { id, type, value, checked } = e.target;
    if (["all", "rent", "sale"].includes(id)) return setFilters({ ...filters, type: id });
    if (type === "checkbox") return setFilters({ ...filters, [id]: checked });
    if (id === "sort_order") {
      const [sort, order] = value.split("_");
      return setFilters({ ...filters, sort, order });
    }
    setFilters({ ...filters, [id]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate(`/search?${filtersToQuery({ ...filters, searchTerm: filters.searchTerm.trim() })}`);
  };

  const handleShowMore = async () => {
    setLoadingMore(true);
    try {
      const data = await api(
        `/listing/get?${filtersToQuery(filtersFromUrl(location.search))}&startIndex=${listings.length}&limit=${PAGE_SIZE + 1}`
      );
      setHasMore(data.length > PAGE_SIZE);
      setListings((prev) => prev.concat(data.slice(0, PAGE_SIZE)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row">
      <aside className="p-7 border-b-2 md:border-r-2 md:min-h-screen md:w-80 shrink-0">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <label htmlFor="searchTerm" className="whitespace-nowrap font-semibold">
              Search term:
            </label>
            <input
              type="text"
              id="searchTerm"
              placeholder="Search..."
              className="border rounded-lg p-3 w-full"
              value={filters.searchTerm}
              onChange={handleChange}
            />
          </div>
          <fieldset className="flex gap-2 flex-wrap items-center">
            <legend className="font-semibold mb-2">Type:</legend>
            {[
              ["all", "Rent & Sale"],
              ["rent", "Rent"],
              ["sale", "Sale"],
            ].map(([id, label]) => (
              <label key={id} className="flex gap-2 mr-3 items-center">
                <input type="radio" name="type" id={id} className="w-5 h-5" onChange={handleChange} checked={filters.type === id} />
                <span>{label}</span>
              </label>
            ))}
            <label className="flex gap-2 items-center">
              <input type="checkbox" id="offer" className="w-5 h-5" onChange={handleChange} checked={filters.offer} />
              <span>Offer</span>
            </label>
          </fieldset>
          <fieldset className="flex gap-2 flex-wrap items-center">
            <legend className="font-semibold mb-2">Amenities:</legend>
            <label className="flex gap-2 mr-3 items-center">
              <input type="checkbox" id="parking" className="w-5 h-5" onChange={handleChange} checked={filters.parking} />
              <span>Parking</span>
            </label>
            <label className="flex gap-2 items-center">
              <input type="checkbox" id="furnished" className="w-5 h-5" onChange={handleChange} checked={filters.furnished} />
              <span>Furnished</span>
            </label>
          </fieldset>
          <div className="flex items-center gap-2">
            <label htmlFor="sort_order" className="font-semibold">
              Sort:
            </label>
            <select
              id="sort_order"
              className="border rounded-lg p-3"
              onChange={handleChange}
              value={`${filters.sort}_${filters.order}`}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <button className="bg-slate-700 text-white p-3 rounded-lg uppercase hover:opacity-95">Search</button>
        </form>
      </aside>

      <section className="flex-1">
        <h1 className="text-3xl font-semibold border-b p-3 text-slate-700 mt-5">Listing results</h1>
        <div className="p-7 flex flex-wrap gap-4">
          {loading && <Spinner />}
          {!loading && error && <p className="text-red-600">{error}</p>}
          {!loading && !error && listings.length === 0 && (
            <p className="text-xl text-slate-700">No listings found. Try different filters.</p>
          )}
          {!loading && listings.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
          {!loading && hasMore && (
            <button
              type="button"
              onClick={handleShowMore}
              disabled={loadingMore}
              className="text-green-700 hover:underline p-7 text-center w-full disabled:opacity-60"
            >
              {loadingMore ? "Loading..." : "Show more"}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
