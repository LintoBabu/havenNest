import { describe, expect, it } from "vitest";
import { api, createListing, signedInUser, validListing } from "./helpers.js";

describe("POST /api/listings", () => {
  it("creates a listing owned by the signed-in user, ignoring any owner in the body", async () => {
    const { agent, user } = await signedInUser();
    const res = await agent.post("/api/listings").send(validListing({ owner: "64b000000000000000000000" }));
    expect(res.status).toBe(201);
    expect(res.body.owner).toBe(user._id);
  });

  it.each([
    ["no images", { images: [] }, /image/],
    ["seven images", { images: Array(7).fill("https://example.com/x.jpg") }, /6 images/],
    ["a short title", { title: "Tiny" }, /at least 10/],
    ["an unknown type", { type: "lease" }, /rent or sale/],
    ["a discount above the price", { offer: true, price: 500, discountPrice: 600 }, /lower than the regular/],
    ["zero bedrooms", { bedrooms: 0 }, /bedroom/],
    ["an image that isn't a URL", { images: ["not a url"] }, /URL/],
  ])("rejects %s with 400", async (_label, overrides, message) => {
    const { agent } = await signedInUser();
    const res = await agent.post("/api/listings").send(validListing(overrides));
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(message);
  });
});

describe("GET /api/listings/:id", () => {
  it("is public", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent);
    const res = await api().get(`/api/listings/${listing._id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe(listing.title);
  });

  it("returns 404 for a missing or malformed id", async () => {
    await api().get("/api/listings/64b000000000000000000000").expect(404);
    await api().get("/api/listings/not-an-id").expect(404);
  });
});

describe("PATCH /api/listings/:id", () => {
  it("lets the owner update their listing", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent);
    const res = await agent
      .patch(`/api/listings/${listing._id}`)
      .send({ title: "Renovated 2BHK apartment", price: 1200 });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: "Renovated 2BHK apartment", price: 1200 });
  });

  it("forbids updating someone else's listing", async () => {
    const owner = await signedInUser();
    const other = await signedInUser();
    const listing = await createListing(owner.agent);
    await other.agent.patch(`/api/listings/${listing._id}`).send({ title: "Hijacked listing title" }).expect(403);
  });

  it("does not allow changing the owner", async () => {
    const { agent, user } = await signedInUser();
    const listing = await createListing(agent);
    const res = await agent.patch(`/api/listings/${listing._id}`).send({ owner: "64b000000000000000000000" });
    expect(res.body.owner).toBe(user._id);
  });

  it("checks the discount against the saved price", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent, { price: 1000 });
    await agent.patch(`/api/listings/${listing._id}`).send({ offer: true, discountPrice: 5000 }).expect(400);
  });

  it("clears the discount when the offer is turned off", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent, { offer: true, discountPrice: 800 });
    const res = await agent.patch(`/api/listings/${listing._id}`).send({ offer: false });
    expect(res.body.discountPrice).toBe(0);
  });
});

describe("DELETE /api/listings/:id", () => {
  it("lets the owner delete their listing", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent);
    await agent.delete(`/api/listings/${listing._id}`).expect(200);
    await api().get(`/api/listings/${listing._id}`).expect(404);
  });

  it("forbids deleting someone else's listing", async () => {
    const owner = await signedInUser();
    const other = await signedInUser();
    const listing = await createListing(owner.agent);
    await other.agent.delete(`/api/listings/${listing._id}`).expect(403);
    await api().get(`/api/listings/${listing._id}`).expect(200);
  });
});

describe("GET /api/listings (search)", () => {
  const seed = async () => {
    const { agent } = await signedInUser();
    await createListing(agent, { title: "Beach house with sea view", address: "Kovalam", type: "sale", price: 90000, parking: true });
    await createListing(agent, { title: "City studio near the metro", address: "Kochi", type: "rent", price: 400, offer: true, discountPrice: 350 });
    await createListing(agent, { title: "Hill cottage with a garden", address: "Munnar", type: "rent", price: 700, furnished: false });
  };
  const addresses = (body: { listings: { address: string }[] }) => body.listings.map((l) => l.address);

  it("searches title, description and address (case-insensitive)", async () => {
    await seed();
    const res = await api().get("/api/listings?q=KOCHI");
    expect(addresses(res.body)).toEqual(["Kochi"]);
  });

  it("filters by type and flags", async () => {
    await seed();
    expect((await api().get("/api/listings?type=rent")).body.listings).toHaveLength(2);
    expect(addresses((await api().get("/api/listings?offer=true")).body)).toEqual(["Kochi"]);
    expect(addresses((await api().get("/api/listings?parking=true")).body)).toEqual(["Kovalam"]);
  });

  it("sorts by price", async () => {
    await seed();
    const res = await api().get("/api/listings?sort=price_asc");
    expect(res.body.listings.map((l: { price: number }) => l.price)).toEqual([400, 700, 90000]);
  });

  it("paginates and reports whether there are more results", async () => {
    await seed();
    const page1 = await api().get("/api/listings?sort=price_asc&limit=2&page=1");
    const page2 = await api().get("/api/listings?sort=price_asc&limit=2&page=2");
    expect(page1.body).toMatchObject({ page: 1, hasMore: true });
    expect(page2.body).toMatchObject({ page: 2, hasMore: false });
    expect(page2.body.listings.map((l: { price: number }) => l.price)).toEqual([90000]);
  });

  it("treats regex characters in the search as plain text", async () => {
    await seed();
    const res = await api().get(`/api/listings?q=${encodeURIComponent(".*")}`);
    expect(res.status).toBe(200);
    expect(res.body.listings).toEqual([]);
  });

  it("rejects an invalid sort with 400", async () => {
    await api().get("/api/listings?sort=random").expect(400);
  });
});
