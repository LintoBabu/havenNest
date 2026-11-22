import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { formatPrice, formatPriceShort } from "@/lib/utils";
import type { Listing } from "@/types/api";
import { ListingCard } from "./components/ListingCard";
import { listingFormSchema, EMPTY_LISTING } from "./listing.schema";
import { listingKeys, toSearchQuery } from "./listings.api";

const listing: Listing = {
  _id: "abc123",
  title: "Sunny 2BHK near the beach",
  description: "Lovely flat",
  address: "Marine Drive, Kochi",
  type: "rent",
  price: 32000,
  offer: true,
  discountPrice: 28000,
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

function renderCard(card: Listing = listing) {
  const queryClient = new QueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ListingCard listing={card} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return queryClient;
}

describe("ListingCard", () => {
  it("shows the discounted monthly price in rupees, the original price and an offer badge", () => {
    renderCard();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/listings/abc123");
    expect(screen.getByTitle("per month").parentElement).toHaveTextContent("₹28,000/mo");
    expect(screen.getByText("₹32,000")).toHaveClass("line-through");
    expect(screen.getByText("Offer")).toBeInTheDocument();
  });

  it("requests a resized image instead of the full-size photo", () => {
    renderCard({ ...listing, images: ["https://images.unsplash.com/photo-123"] });
    const img = screen.getByRole("link").querySelector("img")!;
    expect(img.getAttribute("srcset")).toContain("w=480");
    expect(img).toHaveAttribute("loading", "lazy");
  });

  it("hands the listing to the cache on hover so the details page opens instantly", () => {
    const queryClient = renderCard();
    fireEvent.pointerEnter(screen.getByRole("link"));
    expect(queryClient.getQueryData(listingKeys.detail("abc123"))).toEqual(listing);
  });
});

describe("Indian price formatting", () => {
  it("uses Indian digit grouping for full prices", () => {
    expect(formatPrice(14500000)).toBe("₹1,45,00,000");
  });

  it("uses lakh and crore for short prices", () => {
    expect(formatPriceShort(45000)).toBe("₹45,000");
    expect(formatPriceShort(4500000)).toBe("₹45 L");
    expect(formatPriceShort(14500000)).toBe("₹1.45 Cr");
  });
});

describe("listingFormSchema", () => {
  const valid = { ...EMPTY_LISTING, price: 25000, title: "A lovely family home", description: "Spacious and bright, near schools.", address: "Kochi", images: ["https://x/y.jpg"] };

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
