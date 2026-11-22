import { describe, expect, it } from "vitest";
import { monthlyEmi } from "@/features/listings/emi";
import { cityOf, isNew, postedAgo } from "./utils";

const NOW = new Date("2026-11-22T12:00:00Z").getTime();
const daysAgo = (d: number) => new Date(NOW - d * 86_400_000).toISOString();

describe("postedAgo", () => {
  it.each([
    [0, "today"],
    [1, "yesterday"],
    [3, "3 days ago"],
    [14, "2 weeks ago"],
    [60, "2 months ago"],
  ])("%i days → %s", (days, text) => {
    expect(postedAgo(daysAgo(days), NOW)).toBe(text);
  });
});

describe("isNew", () => {
  it("is true for the last 3 days only", () => {
    expect(isNew(daysAgo(1), 3, NOW)).toBe(true);
    expect(isNew(daysAgo(5), 3, NOW)).toBe(false);
  });
});

describe("cityOf", () => {
  it("takes the last part of the address", () => {
    expect(cityOf("Kakkanad, Kochi")).toBe("Kochi");
    expect(cityOf("Alleppey")).toBe("Alleppey");
  });
});

describe("monthlyEmi", () => {
  it("matches the standard bank formula", () => {
    // ₹50 lakh at 8.5% for 20 years ≈ ₹43,391/month
    expect(Math.round(monthlyEmi(5_000_000, 8.5, 20))).toBe(43391);
  });

  it("handles 0% interest and empty loans", () => {
    expect(monthlyEmi(1_200_000, 0, 10)).toBe(10_000);
    expect(monthlyEmi(0, 8.5, 20)).toBe(0);
  });
});
