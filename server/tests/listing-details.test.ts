import { describe, expect, it, vi } from "vitest";
import { ListingModel, type ListingDocument } from "../src/features/listings/listing.model.js";
import { api, createListing, signedInUser, validListing } from "./helpers.js";

describe("rent vs sale details", () => {
  it("stores rent terms on rentals and fills sensible defaults", async () => {
    const { agent } = await signedInUser();
    const res = await agent.post("/api/listings").send(
      validListing({ type: "rent", deposit: 75000, maintenance: 2500, preferredTenants: "family", availableFrom: "2027-01-15" }),
    );
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ deposit: 75000, maintenance: 2500, preferredTenants: "family", propertyType: "apartment", area: 1100 });
    expect(res.body.availableFrom).toMatch(/^2027-01-15/);
    expect(res.body.negotiable).toBeUndefined();

    const defaults = await agent.post("/api/listings").send(validListing({ type: "rent" }));
    expect(defaults.body).toMatchObject({ deposit: 0, maintenance: 0, preferredTenants: "any" });
    expect(defaults.body.availableFrom).toBeTruthy();
  });

  it("stores sale details on sales and ignores rent-only fields", async () => {
    const { agent } = await signedInUser();
    const res = await agent.post("/api/listings").send(
      validListing({ type: "sale", price: 8_500_000, negotiable: true, possession: "under-construction", propertyAge: "new", deposit: 50000 }),
    );
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ negotiable: true, possession: "under-construction", propertyAge: "new" });
    expect(res.body.deposit).toBeUndefined();
  });

  it("resets a cleared availability date to today in India", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent, { availableFrom: "2027-01-15" });
    const startDay = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
    const res = await agent.patch(`/api/listings/${listing._id}`).send({ availableFrom: null }).expect(200);
    const endDay = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
    expect([startDay, endDay].map((day) => `${day}T00:00:00.000Z`)).toContain(res.body.availableFrom);
  });

  it("clears the old type's fields when a listing switches from rent to sale", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent, { type: "rent", deposit: 60000 });
    const res = await agent.patch(`/api/listings/${listing._id}`).send({ type: "sale", price: 7_000_000 });
    expect(res.status).toBe(200);
    expect(res.body.deposit).toBeUndefined();
    expect(res.body.preferredTenants).toBeUndefined();
    expect(res.body).toMatchObject({ negotiable: false, possession: "ready", propertyAge: "new" });
  });

  it("rejects a stale rental update after another request switches the listing to sale", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent, { type: "rent", deposit: 60000 });
    const path = `/api/listings/${listing._id}`;
    let signalSaveReached!: () => void;
    let releaseSave!: () => void;
    const saveReached = new Promise<void>((resolve) => { signalSaveReached = resolve; });
    const saveReleased = new Promise<void>((resolve) => { releaseSave = resolve; });
    const save = ListingModel.prototype.save;
    const pauseRentalSave = vi.spyOn(ListingModel.prototype, "save").mockImplementation(async function (this: ListingDocument, options) {
      if (this.deposit === 75000) {
        signalSaveReached();
        await saveReleased;
      }
      return save.call(this, options);
    });
    const staleUpdate = agent.patch(path).send({ deposit: 75000 }).then((res) => res);

    try {
      await Promise.race([
        saveReached,
        staleUpdate.then(() => { throw new Error("The rental update finished before reaching the save barrier"); }),
      ]);
      await agent.patch(path).send({ type: "sale", price: 7_000_000 }).expect(200);
    } finally {
      releaseSave();
      await staleUpdate.finally(() => pauseRentalSave.mockRestore());
    }

    expect((await staleUpdate).status).toBe(409);
    const stored = await api().get(path).expect(200);
    expect(stored.body.type).toBe("sale");
    expect(stored.body.deposit).toBeUndefined();
  });

  it.each([
    ["a missing area", { area: undefined }, /number/i],
    ["a tiny area", { area: 50 }, /at least 100/],
    ["an unknown property type", { propertyType: "castle" }, /property type/],
    ["an unknown tenant type", { type: "rent", preferredTenants: "pets" }, /who can rent/],
    ["a negative deposit", { type: "rent", deposit: -1 }, /negative/],
  ])("rejects %s", async (_label, overrides, message) => {
    const { agent } = await signedInUser();
    const res = await agent.post("/api/listings").send(validListing(overrides));
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(message);
  });
});

describe("search by details", () => {
  it("does not assign an apartment type to a legacy listing with no recorded property type", async () => {
    const { agent } = await signedInUser();
    const listing = await createListing(agent);
    const path = `/api/listings/${listing._id}`;
    await ListingModel.updateOne({ _id: listing._id }, { $unset: { propertyType: 1, area: 1 } });

    const stored = await api().get(path).expect(200);
    expect(stored.body.propertyType).toBeUndefined();
    const search = await api().get("/api/listings?propertyType=apartment").expect(200);
    expect(search.body.listings).toEqual([]);
  });

  it("filters by property type", async () => {
    const { agent } = await signedInUser();
    await createListing(agent, { title: "Garden villa with a pool", propertyType: "villa" });
    await createListing(agent, { title: "City studio near the metro", propertyType: "studio" });
    const res = await api().get("/api/listings?propertyType=villa");
    expect(res.body.listings.map((l: { title: string }) => l.title)).toEqual(["Garden villa with a pool"]);
  });

  it("finds rentals open to families, including those open to anyone", async () => {
    const { agent } = await signedInUser();
    await createListing(agent, { title: "Family flat near the school", type: "rent", preferredTenants: "family" });
    await createListing(agent, { title: "Flat open to everyone", type: "rent", preferredTenants: "any" });
    await createListing(agent, { title: "Bachelor pad near the IT park", type: "rent", preferredTenants: "bachelors" });
    await createListing(agent, { title: "Villa for sale by the lake", type: "sale" });
    const res = await api().get("/api/listings?tenants=family&sort=oldest");
    expect(res.body.listings.map((l: { title: string }) => l.title)).toEqual([
      "Family flat near the school",
      "Flat open to everyone",
    ]);
  });
});
