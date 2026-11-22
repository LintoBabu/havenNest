import { useEffect, useState, useSyncExternalStore } from "react";
import { MapPin } from "lucide-react";
import { responsiveImage } from "@/lib/images";
import { cn } from "@/lib/utils";

/** Free photos from Unsplash (https://unsplash.com/license). */
const AUTH_SLIDES = [
  {
    // Roshan Dubey, https://unsplash.com/photos/7vEV2-uFnhg
    src: "https://images.unsplash.com/photo-1678799065447-e165aad0cdef",
    caption: "Backwater homes, Alappuzha",
  },
  {
    // sreesanth p, https://unsplash.com/photos/d8P5NoPYZis
    src: "https://images.unsplash.com/photo-1631773870335-a1811956c99b",
    caption: "Traditional nalukettu, Kerala",
  },
  {
    // https://unsplash.com/photos/ZstNt9R-INc
    src: "https://images.unsplash.com/photo-1563279036-8ae92c62ca4f",
    caption: "Life on the backwaters",
  },
  {
    src: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
    caption: "Feels like home",
  },
] as const;

const INTERVAL_MS = 6000;
const SIZES = "55vw";
const DESKTOP_QUERY = "(min-width: 64rem)"; // Matches the layout's lg breakpoint.
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToDesktop(onChange: () => void) {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function AuthSlideshow({ startIndex = 0 }: { startIndex?: number }) {
  const isDesktop = useSyncExternalStore(subscribeToDesktop, () => window.matchMedia(DESKTOP_QUERY).matches);
  return isDesktop ? <DesktopSlideshow startIndex={startIndex} /> : null;
}

/** Leaves the current photo in place while its replacement downloads and fades in. */
function DesktopSlideshow({ startIndex }: { startIndex: number }) {
  const count = AUTH_SLIDES.length;
  const [slide, setSlide] = useState<{ current: number; incoming: number | null; ready: boolean }>({
    current: startIndex % count,
    incoming: null,
    ready: false,
  });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (hovered || focused || slide.incoming !== null) return;
    const motion = window.matchMedia(REDUCED_MOTION_QUERY);
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      clearTimeout(timer);
      if (!motion.matches) {
        timer = setTimeout(() => {
          setSlide((state) => state.incoming === null
            ? { ...state, incoming: (state.current + 1) % count }
            : state);
        }, INTERVAL_MS);
      }
    };
    schedule();
    motion.addEventListener("change", schedule);
    return () => {
      clearTimeout(timer);
      motion.removeEventListener("change", schedule);
    };
  }, [count, focused, hovered, slide.incoming]);

  const photoReady = async (index: number, photo: HTMLImageElement) => {
    try {
      await photo.decode();
      if (photo.isConnected) {
        setSlide((state) => state.incoming === index ? { ...state, ready: true } : state);
      }
    } catch {
      if (photo.isConnected) discardPhoto(index);
    }
  };

  const discardPhoto = (index: number) => {
    setSlide((state) => state.incoming === index ? { ...state, incoming: null, ready: false } : state);
  };

  return (
    <div
      className="absolute inset-0"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      {[slide.current, slide.incoming].map((index) => {
        if (index === null) return null;
        const photo = AUTH_SLIDES[index]!;
        const incoming = index === slide.incoming;
        return (
          <img
            key={photo.src}
            {...responsiveImage(photo.src, SIZES, 2000)}
            alt=""
            decoding="async"
            fetchPriority={incoming ? "auto" : "high"}
            onLoad={incoming ? (event) => { void photoReady(index, event.currentTarget); } : undefined}
            onError={incoming ? () => discardPhoto(index) : undefined}
            onAnimationEnd={incoming ? () => {
              setSlide((state) => state.incoming === index ? { current: index, incoming: null, ready: false } : state);
            } : undefined}
            className={cn(
              "absolute inset-0 size-full object-cover",
              incoming && (slide.ready ? "animate-auth-photo-in motion-reduce:[animation-duration:1ms]" : "opacity-0"),
            )}
          />
        );
      })}
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/40 to-zinc-950/10" />

      {/* Caption and dots, bottom-right, above the gradient */}
      <div className="absolute right-6 bottom-6 z-10 flex flex-col items-end gap-3 text-white">
        <span className="flex items-center gap-1.5 rounded-full bg-zinc-950/30 px-3 py-1 text-xs ring-1 ring-white/20 backdrop-blur-md">
          <MapPin className="size-3.5" /> {AUTH_SLIDES[slide.current]?.caption}
        </span>
        <div className="flex gap-1.5" role="group" aria-label="Choose background photo">
          {AUTH_SLIDES.map((photo, index) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => {
                setSlide((state) => index === state.incoming ? state : {
                  current: state.current,
                  incoming: index === state.current ? null : index,
                  ready: false,
                });
              }}
              aria-label={`Show photo ${index + 1}: ${photo.caption}`}
              aria-current={index === slide.current}
              className="group grid size-10 place-items-center rounded-full"
            >
              <span className={cn(
                "h-1.5 rounded-full",
                index === slide.current ? "w-6 bg-white" : "w-1.5 bg-white/50 group-hover:bg-white/80",
              )} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
