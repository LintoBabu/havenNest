import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { Listing } from "@/types/api";
import { ListingCard } from "./components/ListingCard";
import { listingFormSchema, EMPTY_LISTING } from "./listing.schema";
import { toSearchQuery } from "./listings.api";

const listing: Listing = {
  _id: "abc123",
  title: "Sunny 2BHK near the beach",
  description: "Lovely flat",
  address: "Marine Drive, Kochi",
  type: "rent",
  price: 1200,
  offer: true,
  discountPrice: 950,
  bedrooms: 2,
  bathrooms: 1,
  furnished: true,
  parking: false,
  images: ["https://example.com/1.jpg"],
  owner: "u1",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("toSearchQuery", () => {
  it("leaves out default values so URLs stay short", () => {
    expect(toSearchQuery({ q: "", type: "all", offer: false, furnished: false, parking: false, sort: "newest" })).toBe("");
  });

  it("includes only the active filters", () => {
    expect(toSearchQuery({ q: "kochi", type: "rent", offer: true, sort: "price_asc" })).toBe(
      "q=kochi&type=rent&offer=true&sort=price_asc",
    );
  });
});

describe("ListingCard", () => {
  it("shows the discounted monthly price, the original price and an offer badge", () => {
    render(
      <MemoryRouter>
        <ListingCard listing={listing} />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link")).toHaveAttribute("href", "/listings/abc123");
    expect(screen.getByText("$950")).toBeInTheDocument();
    expect(screen.getByText("$1,200")).toHaveClass("line-through");
    expect(screen.getByText("/ month")).toBeInTheDocument();
    expect(screen.getByText("Offer")).toBeInTheDocument();
  });
});

describe("listingFormSchema", () => {
  const valid = { ...EMPTY_LISTING, title: "A lovely family home", description: "Spacious and bright, near schools.", address: "Kochi", images: ["https://x/y.jpg"] };

  it("accepts a complete listing", () => {
    expect(listingFormSchema.safeParse(valid).success).toBe(true);
  });

  it("requires at least one photo", () => {
    const result = listingFormSchema.safeParse({ ...valid, images: [] });
    expect(result.success).toBe(false);
  });

  it("rejects a discount that isn't lower than the price", () => {
    const result = listingFormSchema.safeParse({ ...valid, offer: true, price: 1000, discountPrice: 1000 });
    expect(result.error?.issues[0]?.path).toEqual(["discountPrice"]);
  });
});
