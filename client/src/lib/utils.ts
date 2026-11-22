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

export const timeAgo = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days < 1) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
};
