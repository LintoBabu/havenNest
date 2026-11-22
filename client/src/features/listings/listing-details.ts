import { PROPERTY_TYPES } from "@/types/api";

export const PROPERTY_TYPE_LABELS = {
  apartment: "Apartment",
  house: "House",
  villa: "Villa",
  studio: "Studio",
} as const;

export const PROPERTY_TYPE_OPTIONS = PROPERTY_TYPES.map((value) => ({ value, label: PROPERTY_TYPE_LABELS[value] }));

export const TENANT_LABELS = {
  any: "Open to anyone",
  family: "Families",
  bachelors: "Bachelors",
  company: "Companies",
} as const;

export const POSSESSION_LABELS = {
  ready: "Ready to move in",
  "under-construction": "Under construction",
} as const;

export const PROPERTY_AGE_LABELS = {
  new: "New",
  "under-5": "Under 5 years",
  "5-10": "5–10 years",
  "10-plus": "Over 10 years",
} as const;

export function formatArea(area: number) {
  return `${area.toLocaleString("en-IN")} sq ft`;
}
