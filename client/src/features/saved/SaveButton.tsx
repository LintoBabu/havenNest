import type { MouseEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useCurrentUser } from "@/features/auth/auth.store";
import { cn } from "@/lib/utils";
import { useSavedIds, useToggleSaved } from "./saved.api";

type SaveButtonProps = {
  listingId: string;
  /** "overlay" sits on top of a card photo; "button" is a regular outlined button. */
  variant?: "overlay" | "button";
  className?: string;
};

/** ♥ toggle. Signed-out visitors are sent to sign in and brought back afterwards. */
export function SaveButton({ listingId, variant = "overlay", className }: SaveButtonProps) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: savedIds } = useSavedIds();
  const toggle = useToggleSaved();
  const saved = savedIds?.has(listingId) ?? false;

  const onClick = (e: MouseEvent) => {
    // Cards are links: don't open the listing when tapping the heart
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast("Sign in to save homes", { description: "Your saved homes appear in your profile." });
      navigate("/sign-in", { state: { from: location.pathname + location.search } });
      return;
    }
    toggle.mutate(
      { id: listingId, save: !saved },
      { onSuccess: () => toast.success(saved ? "Removed from saved homes" : "Saved to your profile") },
    );
  };

  const label = saved ? "Remove from saved homes" : "Save this home";

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cn(
          "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium ring-1 transition",
          saved
            ? "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900"
            : "bg-surface text-zinc-800 ring-stroke hover:bg-surface-muted dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-800 dark:hover:bg-zinc-800",
          className,
        )}
      >
        <Heart className={cn("size-4", saved && "fill-current")} /> {saved ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-9 place-items-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110 active:scale-95",
        className,
      )}
    >
      <Heart className={cn("size-[18px] transition", saved ? "fill-rose-500 text-rose-500" : "text-zinc-700")} />
    </button>
  );
}
