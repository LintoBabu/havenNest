import { describe, expect, it } from "vitest";
import { api, createListing, signedInUser, validListing } from "./helpers.js";

describe("creating listings", () => {
  it("creates a listing owned by the signed-in user, ignoring any userRef in the body", async () => {
    const { agent, user } = await signedInUser();
    const res = await agent
      .post("/api/listing/create")
      .send(validListing({ userRef: "someone-else" }));

    expect(res.status).toBe(201);
    expect(res.body.userRef).toBe(user._id);
  });

  it.each([
    ["no images", { imageUrls: [] }, /image/],
    ["seven images", { imageUrls: Array(7).fill("https://example.com/x.jpg") }, /6 images/],
    ["a short name", { name: "Tiny" }, /at least 10/],
    ["an unknown type", { type: "lease" }, /rent or sale/],
    ["a discount above the price", { offer: true, regularPrice: 500, discountPrice: 600 }, /lower than regular/],
    ["zero bedrooms", { bedrooms: 0 }, /bedroom/],
  ])("rejects %s with 400", async (_label, overrides, message) => {
    const { agent } = await signedInUser();
    const res = await agent.post("/api/listing/create").send(validListing(overrides));
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(message);
  });
});

describe("reading listings", () => {
  it("returns a single listing publicly", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent);
    const res = await api().get(`/api/listing/get/${listing._id}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe(listing.name);
  });

  it("returns 404 for a missing or malformed id", async () => {
    await api().get("/api/listing/get/64b000000000000000000000").expect(404);
    await api().get("/api/listing/get/not-an-id").expect(404);
  });
});

describe("updating listings", () => {
  it("lets the owner update their listing", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent);
    const res = await agent
      .post(`/api/listing/update/${listing._id}`)
      .send({ name: "Renovated 2BHK apartment", regularPrice: 1200 });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Renovated 2BHK apartment");
    expect(res.body.regularPrice).toBe(1200);
  });

  it("forbids updating someone else's listing", async () => {
    const owner = await signedInUser();
    const other = await signedInUser();
    const listing = await createListing(owner.agent);
    const res = await other.agent.post(`/api/listing/update/${listing._id}`).send({ name: "Hijacked listing name" });
    expect(res.status).toBe(403);
  });

  it("does not allow changing the owner", async () => {
    const { agent, user } = await signedInUser();
    const listing = await createListing(agent);
    const res = await agent.post(`/api/listing/update/${listing._id}`).send({ userRef: "someone-else" });
    expect(res.body.userRef).toBe(user._id);
  });

  it("still validates on update", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent);
    const res = await agent
      .post(`/api/listing/update/${listing._id}`)
      .send({ offer: true, discountPrice: 5000 });
    expect(res.status).toBe(400);
  });
});

describe("deleting listings", () => {
  it("lets the owner delete their listing", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent);
    await agent.delete(`/api/listing/delete/${listing._id}`).expect(200);
    await api().get(`/api/listing/get/${listing._id}`).expect(404);
  });

  it("forbids deleting someone else's listing", async () => {
    const owner = await signedInUser();
    const other = await signedInUser();
    const listing = await createListing(owner.agent);
    await other.agent.delete(`/api/listing/delete/${listing._id}`).expect(403);
    await api().get(`/api/listing/get/${listing._id}`).expect(200);
  });
});

describe("GET /api/listing/get (search)", () => {
  const seed = async () => {
    const { agent } = await signedInUser();
    await createListing(agent, { name: "Beach house with sea view", address: "Kovalam", type: "sale", regularPrice: 90000, parking: true });
    await createListing(agent, { name: "City studio near metro line", address: "Kochi", type: "rent", regularPrice: 400, offer: true, discountPrice: 350 });
    await createListing(agent, { name: "Hill cottage with garden", address: "Munnar", type: "rent", regularPrice: 700, furnished: false });
  };

  it("searches by keyword in name, description or address (case-insensitive)", async () => {
    await seed();
    const res = await api().get("/api/listing/get?searchTerm=KOCHI");
    expect(res.body.map((l) => l.address)).toEqual(["Kochi"]);
  });

  it("filters by type and flags", async () => {
    await seed();
    const rent = await api().get("/api/listing/get?type=rent");
    expect(rent.body).toHaveLength(2);
    const offers = await api().get("/api/listing/get?offer=true");
    expect(offers.body.map((l) => l.address)).toEqual(["Kochi"]);
    const parking = await api().get("/api/listing/get?parking=true");
    expect(parking.body.map((l) => l.address)).toEqual(["Kovalam"]);
  });

  it("sorts by price", async () => {
    await seed();
    const res = await api().get("/api/listing/get?sort=regularPrice&order=asc");
    expect(res.body.map((l) => l.regularPrice)).toEqual([400, 700, 90000]);
  });

  it("paginates with limit and startIndex", async () => {
    await seed();
    const page1 = await api().get("/api/listing/get?sort=regularPrice&order=asc&limit=2");
    const page2 = await api().get("/api/listing/get?sort=regularPrice&order=asc&limit=2&startIndex=2");
    expect(page1.body.map((l) => l.regularPrice)).toEqual([400, 700]);
    expect(page2.body.map((l) => l.regularPrice)).toEqual([90000]);
  });

  it("treats regex characters in the search term as plain text", async () => {
    await seed();
    const res = await api().get(`/api/listing/get?searchTerm=${encodeURIComponent(".*")}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
