import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/Feedback";
import { apiRequest } from "@/lib/api-client";
import { responsiveImage } from "@/lib/images";
import { plural } from "@/lib/utils";
import type { CityStat } from "@/types/api";

const useCities = () =>
  useQuery({ queryKey: ["listings", "cities"], queryFn: () => apiRequest<CityStat[]>("/listings/cities"), staleTime: 5 * 60_000 });

/** Photo tiles for the cities with the most listings; each opens a search for that city. */
export function BrowseByCity() {
  const { data: cities, isPending } = useCities();
  if (!isPending && !cities?.length) return null;

  return (
    <section className="container-page mt-20">
      <h2 className="text-2xl font-semibold tracking-tight">Browse by city</h2>
      <p className="mt-1 text-zinc-500">From Kerala&apos;s backwaters to South India&apos;s IT hubs</p>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {isPending
          ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-[4/3]" />)
          : cities!.map(({ city, count, image }, i) => (
              <Link
                key={city}
                to={`/search?q=${encodeURIComponent(city)}`}
                draggable={false}
                className={
                  "group relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] select-none " +
                  // The top city gets a bigger tile on wide screens
                  (i === 0 ? "md:col-span-2 md:row-span-2 md:aspect-auto" : "")
                }
              >
                <img
                  {...responsiveImage(image, i === 0 ? "(min-width: 768px) 50vw, 50vw" : "(min-width: 768px) 25vw, 50vw", 1280)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-zinc-950/10 to-transparent" />
                <div className="absolute inset-x-3 bottom-3 text-white sm:inset-x-4 sm:bottom-4">
                  <p className={`wrap-anywhere font-semibold leading-tight ${i === 0 ? "text-base md:text-2xl" : "text-sm lg:text-lg"}`}>
                    {city}
                  </p>
                  <p className="text-sm text-white/80">{plural(count, "home")}</p>
                </div>
              </Link>
            ))}
      </div>
    </section>
  );
}
