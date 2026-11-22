import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names and lets later Tailwind classes override earlier ones. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

// Indian rupees with Indian digit grouping, e.g. ₹1,45,00,000
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

const CRORE = 10_000_000;
const LAKH = 100_000;

/** Full price, e.g. ₹45,000 or ₹1,45,00,000. */
export const formatPrice = (value: number) => rupees.format(value);

/** Short price the way it's said in India, e.g. ₹45,000, ₹45 L, ₹1.45 Cr. */
export const formatPriceShort = (value: number) => {
  if (value >= CRORE) return `₹${decimal.format(value / CRORE)} Cr`;
  if (value >= LAKH) return `₹${decimal.format(value / LAKH)} L`;
  return formatPrice(value);
};

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

const relative = new Intl.RelativeTimeFormat("en-IN", { numeric: "auto" });

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

/** "today", "yesterday", "3 weeks ago", "2 months ago"… using the browser's own wording. */
export function postedAgo(iso: string, now = Date.now()) {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) {
      const value = Math.round(seconds / size);
      // Within a day, "today" reads better than "5 hours ago" for a listing
      return unit === "hour" || unit === "minute" ? "today" : relative.format(value, unit);
    }
  }
  return "today";
}

/** Listings posted in the last few days get a "New" badge. */
export const isNew = (iso: string, days = 3, now = Date.now()) => now - new Date(iso).getTime() < days * 86_400_000;

/** "Kakkanad, Kochi" → "Kochi": the city is the last part of an address. */
export const cityOf = (address: string) => address.split(",").at(-1)!.trim();
