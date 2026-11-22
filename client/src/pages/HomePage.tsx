import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, BadgeCheck, Camera, Search, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { buttonClasses } from "@/components/ui/button-styles";
import { BrowseByCity } from "@/features/listings/components/BrowseByCity";
import { ListingCard, ListingCardSkeleton, ListingGrid } from "@/features/listings/components/ListingCard";
import { toSearchQuery } from "@/features/listings/listing-search";
import { useListingPreview } from "@/features/listings/listings.api";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { responsiveImage } from "@/lib/images";
import type { ListingSearchParams } from "@/types/api";

const HERO_IMAGE = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9";

const ROWS: { title: string; subtitle: string; params: Partial<ListingSearchParams> }[] = [
  { title: "Special offers", subtitle: "Homes with a reduced price right now", params: { offer: true } },
  { title: "Latest places for rent", subtitle: "Fresh rentals from owners", params: { type: "rent" } },
  { title: "Latest homes for sale", subtitle: "Find a place to call your own", params: { type: "sale" } },
];

const FEATURES = [
  { icon: BadgeCheck, title: "Straight from owners", text: "Talk directly to the people who own the home, with no middlemen." },
  { icon: Camera, title: "List in minutes", text: "Drag in your photos, set a price, and your listing is live." },
  { icon: ShieldCheck, title: "Private by design", text: "Secure httpOnly sessions and validated data on every request." },
];

function HeroSearch() {
  const [q, setQ] = useState("");
  const [type, setType] = useState<ListingSearchParams["type"]>("all");
  const navigate = useNavigate();
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/search?${toSearchQuery({ q: q.trim(), type })}`);
  };
  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className="mt-8 flex w-full max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-zinc-950/20 select-none sm:flex-row dark:bg-zinc-900"
    >
      <Select
        label="Rent or buy"
        variant="ghost"
        value={type}
        onChange={setType}
        options={[
          { value: "all", label: "Rent or buy" },
          { value: "rent", label: "Rent" },
          { value: "sale", label: "Buy" },
        ]}
        className="h-12 w-full gap-1.5 sm:w-auto"
      />
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-zinc-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try “Kochi”, “villa” or “studio”"
          aria-label="Search"
          className="h-12 w-full rounded-xl bg-transparent pr-3 pl-10 text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
        />
      </div>
      <Button type="submit" size="lg">
        Search
      </Button>
    </form>
  );
}

function ListingRow({ title, subtitle, params }: (typeof ROWS)[number]) {
  const { data: listings, isPending } = useListingPreview(params, 4);
  if (!isPending && !listings?.length) return null;
  return (
    <section className="container-page mt-20">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-zinc-500">{subtitle}</p>
        </div>
        <Link
          to={`/search?${toSearchQuery(params)}`}
          className="group hidden shrink-0 items-center gap-1 text-sm font-medium text-brand-700 sm:flex dark:text-brand-400"
        >
          View all <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </Link>
      </div>
      <ListingGrid>
        {isPending
          ? Array.from({ length: 4 }, (_, i) => <ListingCardSkeleton key={i} />)
          : listings!.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
      </ListingGrid>
    </section>
  );
}

export default function HomePage() {
  useDocumentTitle();
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <img
          {...responsiveImage(HERO_IMAGE, "100vw", 2000)}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-zinc-950/85 via-zinc-950/60 to-zinc-950/20" />
        <div className="container-page flex min-h-[78vh] flex-col justify-center py-24 text-white">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm ring-1 ring-white/20 backdrop-blur select-none">
            <Sparkles className="size-4 text-brand-300" /> Homes from real owners
          </span>
          <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            Find a place you&apos;ll love to call home.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/80">
            Search apartments, villas and cottages to rent or buy, or list your own property in minutes.
          </p>
          <HeroSearch />
        </div>
      </section>

      <ListingRow {...ROWS[0]!} />
      <BrowseByCity />
      {ROWS.slice(1).map((row) => (
        <ListingRow key={row.title} {...row} />
      ))}

      <section className="container-page mt-24">
        <div className="grid gap-6 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:ring-zinc-800">
              <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-zinc-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page mt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-14 text-white sm:px-14">
          <div className="absolute -top-24 -right-24 size-72 rounded-full bg-white/10 blur-2xl" />
          <h2 className="max-w-lg text-3xl font-semibold tracking-tight">Have a place to rent or sell?</h2>
          <p className="mt-3 max-w-lg text-white/80">Create a free listing with photos and reach people looking for their next home.</p>
          <Link to="/listings/new" className={buttonClasses({ variant: "secondary", size: "lg" }) + " mt-8"}>
            List your property <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
