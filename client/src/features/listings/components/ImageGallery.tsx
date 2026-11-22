import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { responsiveImage } from "@/lib/images";
import { cn } from "@/lib/utils";

/** A grid of photos (1 large + up to 4 small) with a full-screen viewer. */
export function ImageGallery({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);

  const step = useCallback(
    (delta: number) => setOpen((i) => (i === null ? i : (i + delta + images.length) % images.length)),
    [images.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, step]);

  const thumbs = images.slice(1, 5);

  return (
    <>
      {/* Fixed-height grid: every tile is cropped to fill its cell, so photos of any shape leave no gaps */}
      <div
        className={cn(
          "grid gap-2 overflow-hidden rounded-[var(--radius-card)] md:h-[480px]",
          thumbs.length ? "md:grid-cols-4 md:grid-rows-2" : "",
        )}
      >
        <button
          type="button"
          onClick={() => setOpen(0)}
          className={cn(
            "relative aspect-[16/10] min-h-0 overflow-hidden md:aspect-auto",
            thumbs.length ? "md:col-span-2 md:row-span-2" : "",
          )}
        >
          <img
            {...responsiveImage(images[0]!, thumbs.length ? "(min-width: 768px) 50vw, 100vw" : "100vw", 2000)}
            alt={`${title}, photo 1`}
            width={1280}
            height={800}
            fetchPriority="high"
            decoding="async"
            className="size-full object-cover transition hover:brightness-95"
          />
        </button>
        {thumbs.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => setOpen(i + 1)}
            className={cn(
              "relative hidden min-h-0 overflow-hidden md:block",
              // Fill the right half evenly whatever the photo count (1–4 thumbnails)
              thumbs.length === 1 && "md:col-span-2 md:row-span-2",
              thumbs.length === 2 && "md:row-span-2",
              thumbs.length === 3 && i === 2 && "md:col-span-2",
            )}
          >
            <img
              {...responsiveImage(src, "25vw", 960)}
              alt={`${title}, photo ${i + 2}`}
              width={640}
              height={480}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition hover:brightness-95"
            />
          </button>
        ))}
      </div>
      {images.length > 1 && (
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
        >
          <Images className="size-4" /> View all {images.length} photos
        </button>
      )}

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/95 p-4"
          onClick={() => setOpen(null)}
        >
          <img
            {...responsiveImage(images[open]!, "90vw", 2000)}
            alt={`${title}, photo ${open + 1}`}
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button type="button" onClick={() => setOpen(null)} className="absolute top-4 right-4 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20" aria-label="Close">
            <X className="size-5" />
          </button>
          {images.length > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-4 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="Previous photo">
                <ChevronLeft className="size-5" />
              </button>
              <button type="button" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-4 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="Next photo">
                <ChevronRight className="size-5" />
              </button>
              <p className="absolute bottom-6 text-sm text-white/80">
                {open + 1} / {images.length}
              </p>
            </>
          )}
        </div>
      )}
    </>
  );
}
