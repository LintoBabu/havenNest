import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ListingCard from "../components/ListingCard";
import { api } from "../lib/api";

const SECTIONS = [
  { key: "offer", title: "Recent offers", query: "offer=true", more: "Show more offers" },
  { key: "rent", title: "Recent places for rent", query: "type=rent", more: "Show more places for rent" },
  { key: "sale", title: "Recent places for sale", query: "type=sale", more: "Show more places for sale" },
];

export default function Home() {
  const [sections, setSections] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all(SECTIONS.map((s) => api(`/listing/get?${s.query}&limit=4`)))
      .then((results) => setSections(Object.fromEntries(SECTIONS.map((s, i) => [s.key, results[i]]))))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const isEmpty = !loading && !error && SECTIONS.every((s) => !sections[s.key]?.length);

  return (
    <main>
      <section className="flex flex-col gap-6 py-20 sm:py-28 px-3 max-w-6xl mx-auto">
        <h1 className="text-slate-700 font-bold text-3xl lg:text-6xl">
          Find your next <span className="text-slate-500">perfect</span>
          <br />
          place with ease
        </h1>
        <p className="text-gray-500 text-sm sm:text-base">
          HavenNest is the easiest way to find a home to rent or buy.
          <br />
          Browse homes from real owners, or list your own in minutes.
        </p>
        <div className="flex gap-4 flex-wrap">
          <Link to="/search" className="bg-slate-700 text-white px-6 py-3 rounded-lg font-semibold hover:opacity-95">
            Let&apos;s get started
          </Link>
          <Link to="/create-listing" className="text-blue-800 font-semibold py-3 hover:underline">
            List your property →
          </Link>
        </div>
      </section>

      <div className="max-w-6xl mx-auto p-3 flex flex-col gap-10 mb-16">
        {loading && <p className="text-slate-500">Loading listings...</p>}
        {error && <p className="text-red-600">{error}</p>}
        {isEmpty && (
          <p className="text-slate-600">
            No listings yet. Be the first to{" "}
            <Link to="/create-listing" className="text-blue-800 underline">
              add one
            </Link>
            .
          </p>
        )}
        {SECTIONS.map(
          (s) =>
            sections[s.key]?.length > 0 && (
              <section key={s.key}>
                <div className="my-3">
                  <h2 className="text-2xl font-semibold text-slate-600">{s.title}</h2>
                  <Link to={`/search?${s.query}`} className="text-sm text-blue-800 hover:underline">
                    {s.more}
                  </Link>
                </div>
                <div className="flex flex-wrap gap-4">
                  {sections[s.key].map((listing) => (
                    <ListingCard key={listing._id} listing={listing} />
                  ))}
                </div>
              </section>
            )
        )}
      </div>
    </main>
  );
}
