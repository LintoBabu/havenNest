import { Armchair, Car, RotateCcw, Tag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import { SegmentedControl, ToggleChip } from "@/components/ui/Toggle";
import type { ListingSearchParams, ListingSort } from "@/types/api";

const SORT_OPTIONS: { value: ListingSort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

type SearchFiltersProps = {
  value: ListingSearchParams;
  onChange: (patch: Partial<ListingSearchParams>) => void;
  onReset: () => void;
};

/** Filter bar for the search page. Every change updates the URL immediately. */
export function SearchFilters({ value, onChange, onReset }: SearchFiltersProps) {
  const hasFilters = value.type !== "all" || value.offer || value.furnished || value.parking || value.q;
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          label="Listing type"
          value={value.type}
          onChange={(type) => onChange({ type })}
          options={[
            { value: "all", label: "All" },
            { value: "rent", label: "Rent" },
            { value: "sale", label: "Buy" },
          ]}
        />
        <ToggleChip checked={value.offer} onChange={(offer) => onChange({ offer })} icon={<Tag className="size-4" />}>
          Offers
        </ToggleChip>
        <ToggleChip checked={value.parking} onChange={(parking) => onChange({ parking })} icon={<Car className="size-4" />}>
          Parking
        </ToggleChip>
        <ToggleChip checked={value.furnished} onChange={(furnished) => onChange({ furnished })} icon={<Armchair className="size-4" />}>
          Furnished
        </ToggleChip>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="size-4" /> Reset
          </Button>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm text-zinc-500">
        Sort
        <Select
          value={value.sort}
          onChange={(e) => onChange({ sort: e.target.value as ListingSort })}
          className="w-auto py-2"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </label>
    </div>
  );
}
