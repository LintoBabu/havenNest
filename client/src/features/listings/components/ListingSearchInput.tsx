import { useEffect, useId, useState } from "react";
import { useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Search } from "lucide-react";
import { useCurrentUser } from "@/features/auth/auth.store";
import { cn } from "@/lib/utils";
import type { ListingSearchParams } from "@/types/api";
import { searchListings } from "../listing-search";

type Props = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  allowGuestSuggestions?: boolean;
  filters?: Partial<ListingSearchParams>;
  className?: string;
  inputClassName?: string;
};

export function ListingSearchInput({ value, onChange, label, placeholder, allowGuestSuggestions = false, filters, className, inputClassName }: Props) {
  const user = useCurrentUser();
  const canSuggest = Boolean(user) || allowGuestSuggestions;
  const navigate = useNavigate();
  const listId = useId();
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [activeId, setActiveId] = useState<string>();
  const term = value.trim();
  const [debounced, setDebounced] = useState("");
  const open = canSuggest && focused && !dismissed && term.length >= 2 && term.length <= 100;

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => setDebounced(term), 200);
    return () => window.clearTimeout(timer);
  }, [open, term]);

  const params = { ...filters, q: debounced };
  const query = useQuery({
    queryKey: ["listings", "suggestions", params],
    queryFn: ({ signal }) => searchListings(params, 1, 4, signal),
    enabled: open && term === debounced,
    retry: false,
  });
  const listings = term === debounced ? query.data?.listings ?? [] : [];
  const activeIndex = listings.findIndex((listing) => listing._id === activeId);
  const activeOption = activeIndex < 0 ? undefined : `${listId}-${listings[activeIndex]!._id}`;

  useEffect(() => {
    if (open && activeOption) document.getElementById(activeOption)?.scrollIntoView({ block: "nearest" });
  }, [open, activeOption]);

  const openListing = (id: string) => {
    setDismissed(true);
    navigate(`/listings/${id}`);
  };

  return (
    <div className={cn("relative min-w-0", className)}>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-500" />
      <input
        type="text"
        role={canSuggest ? "combobox" : undefined}
        aria-label={label}
        aria-autocomplete={canSuggest ? "list" : undefined}
        aria-expanded={canSuggest ? open : undefined}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? activeOption : undefined}
        autoComplete="off"
        maxLength={100}
        placeholder={placeholder}
        value={value}
        onFocus={() => { setFocused(true); setDismissed(false); }}
        onBlur={() => { setFocused(false); setActiveId(undefined); }}
        onChange={(event) => {
          onChange(event.currentTarget.value);
          setDismissed(false);
          setActiveId(undefined);
        }}
        onKeyDown={(event) => {
          if (!open) return;
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            setDismissed(true);
            setActiveId(undefined);
          } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && listings.length) {
            event.preventDefault();
            const next = event.key === "ArrowDown"
              ? (activeIndex + 1) % listings.length
              : (activeIndex <= 0 ? listings.length : activeIndex) - 1;
            setActiveId(listings[next]?._id);
          } else if (event.key === "Enter" && activeIndex >= 0) {
            event.preventDefault();
            openListing(listings[activeIndex]!._id);
          }
        }}
        className={cn("w-full rounded-xl pr-3 pl-10 text-sm", inputClassName)}
      />
      {open && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl bg-surface text-zinc-900 shadow-xl ring-1 ring-stroke/65 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-800">
          <ul id={listId} role="listbox" aria-label="Matching homes" className="max-h-60 overflow-y-auto">
            {listings.map((listing, index) => (
              <li
                key={listing._id}
                id={`${listId}-${listing._id}`}
                role="option"
                aria-selected={activeIndex === index}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => openListing(listing._id)}
                className="flex cursor-pointer items-center gap-3 border-b border-stroke/50 px-3 py-2 last:border-b-0 hover:bg-brand-50 aria-selected:bg-brand-100 dark:border-zinc-800 dark:hover:bg-zinc-800 dark:aria-selected:bg-brand-950"
              >
                <MapPin className="size-4 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{listing.title}</span>
                  <span className="block truncate text-xs text-zinc-600 dark:text-zinc-400">{listing.address}</span>
                </span>
              </li>
            ))}
          </ul>
          {listings.length === 0 && (
            <p role="status" className="px-3 py-2.5 text-sm text-zinc-600 dark:text-zinc-400">
              {term !== debounced || query.isPending ? "Looking up homes…"
                : query.isError ? "Suggestions are unavailable. Press Enter to search."
                : "No matching suggestions"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
