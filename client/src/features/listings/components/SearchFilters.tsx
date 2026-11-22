import { Armchair, Car, RotateCcw, Tag, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { SegmentedControl, ToggleChip } from "@/components/ui/Toggle";
import type { ListingSearchParams, ListingSort } from "@/types/api";
import { PROPERTY_TYPE_OPTIONS } from "../listing-details";

const PROPERTY_OPTIONS = [{ value: "all", label: "All property types" } as const, ...PROPERTY_TYPE_OPTIONS];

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
  const hasFilters = value.type !== "all" || value.propertyType !== "all" || value.tenants ||
    value.offer || value.furnished || value.parking || value.q || value.sort !== "newest";
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          label="Listing type"
          value={value.type}
          onChange={(type) => onChange(type === "rent" ? { type } : { type, tenants: undefined })}
          options={[
            { value: "all", label: "All" },
            { value: "rent", label: "Rent" },
            { value: "sale", label: "Buy" },
          ]}
        />
        <Select
          label="Property type"
          value={value.propertyType}
          onChange={(propertyType) => onChange({ propertyType })}
          options={PROPERTY_OPTIONS}
        />
        <ToggleChip
          checked={value.tenants === "family"}
          onChange={(checked) => onChange(checked ? { type: "rent", tenants: "family" } : { tenants: undefined })}
          icon={<Users className="size-4" />}
        >
          Family-friendly
        </ToggleChip>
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
      <Select
        label="Sort listings"
        value={value.sort}
        onChange={(sort) => onChange({ sort })}
        options={SORT_OPTIONS}
        className="w-full sm:w-56 lg:shrink-0"
      />
    </div>
  );
}
