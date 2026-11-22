import { describe, expect, it } from "vitest";
import { EnquiryModel } from "../src/features/enquiries/enquiry.model.js";
import { api, createListing, signedInUser } from "./helpers.js";

describe("saved listings (/api/me/saved)", () => {
  it("saves and unsaves a listing, idempotently", async () => {
    const owner = await signedInUser();
    const me = await signedInUser();
    const listing = await createListing(owner.agent);

    await me.agent.put(`/api/me/saved/${listing._id}`).expect(204);
    await me.agent.put(`/api/me/saved/${listing._id}`).expect(204); // saving twice is fine
    expect((await me.agent.get("/api/me/saved/ids")).body).toEqual([listing._id]);
    expect((await me.agent.get("/api/me/saved")).body[0].title).toBe(listing.title);

    await me.agent.delete(`/api/me/saved/${listing._id}`).expect(204);
    expect((await me.agent.get("/api/me/saved/ids")).body).toEqual([]);
  });

  it("returns 404 for a listing that doesn't exist, and requires sign-in", async () => {
    const me = await signedInUser();
    await me.agent.put("/api/me/saved/64b000000000000000000000").expect(404);
    await api().get("/api/me/saved").expect(401);
  });

  it("drops listings that were deleted after being saved", async () => {
    const owner = await signedInUser();
    const me = await signedInUser();
    const listing = await createListing(owner.agent);
    await me.agent.put(`/api/me/saved/${listing._id}`).expect(204);
    await owner.agent.delete(`/api/listings/${listing._id}`).expect(200);
    expect((await me.agent.get("/api/me/saved")).body).toEqual([]);
    expect((await me.agent.get("/api/me/saved/ids")).body).toEqual([]);
  });
});

describe("enquiries (/api/enquiries)", () => {
  it("lets a visitor message the owner, who sees it in their inbox", async () => {
    const owner = await signedInUser();
    const visitor = await signedInUser();
    const listing = await createListing(owner.agent);

    const sent = await visitor.agent
      .post(`/api/enquiries/${listing._id}`)
      .send({ message: "Is this still available next month?", phone: "+91 98470 12345" });
    expect(sent.status).toBe(201);

    const inbox = await owner.agent.get("/api/enquiries/received");
    expect(inbox.body).toHaveLength(1);
    expect(inbox.body[0]).toMatchObject({
      message: "Is this still available next month?",
      phone: "+91 98470 12345",
      listing: { title: listing.title },
      from: { username: visitor.user.username },
    });
    expect(inbox.body[0].readAt).toBeUndefined();

    const outbox = await visitor.agent.get("/api/enquiries/sent");
    expect(outbox.body[0].to.username).toBe(owner.user.username);
  });

  it("lets only the recipient mark an enquiry as read", async () => {
    const owner = await signedInUser();
    const visitor = await signedInUser();
    const listing = await createListing(owner.agent);
    const { body: enquiry } = await visitor.agent
      .post(`/api/enquiries/${listing._id}`)
      .send({ message: "Can I visit on Saturday morning?" });

    await visitor.agent.post(`/api/enquiries/${enquiry._id}/read`).expect(404);
    const res = await owner.agent.post(`/api/enquiries/${enquiry._id}/read`).expect(200);
    expect(res.body.readAt).toBeTruthy();
  });

  it.each([
    ["a too-short message", { message: "Hi" }, /at least 10/],
    ["an invalid phone", { message: "Is it still available?", phone: "call me" }, /phone/],
  ])("rejects %s", async (_label, body, message) => {
    const owner = await signedInUser();
    const visitor = await signedInUser();
    const listing = await createListing(owner.agent);
    const res = await visitor.agent.post(`/api/enquiries/${listing._id}`).send(body);
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(message);
  });

  it("doesn't let owners enquire about their own listing", async () => {
    const owner = await signedInUser();
    const listing = await createListing(owner.agent);
    await owner.agent.post(`/api/enquiries/${listing._id}`).send({ message: "Talking to myself here" }).expect(400);
  });

  it("removes enquiries when the listing is deleted", async () => {
    const owner = await signedInUser();
    const visitor = await signedInUser();
    const listing = await createListing(owner.agent);
    await visitor.agent.post(`/api/enquiries/${listing._id}`).send({ message: "Still available for rent?" });
    await owner.agent.delete(`/api/listings/${listing._id}`).expect(200);
    expect((await owner.agent.get("/api/enquiries/received")).body).toEqual([]);
  });

  it("lets the sender delete their copy without removing the recipient's copy", async () => {
    const owner = await signedInUser();
    const sender = await signedInUser();
    const listing = await createListing(owner.agent);
    const { body } = await sender.agent.post(`/api/enquiries/${listing._id}`)
      .send({ message: "Could I see this property on Saturday?" }).expect(201);
    const path = `/api/enquiries/${body._id}`;

    await sender.agent.delete(path).expect(204);
    await sender.agent.delete(path).expect(204);
    expect((await sender.agent.get("/api/enquiries/sent").expect(200)).body).toEqual([]);
    const { body: inbox } = await owner.agent.get("/api/enquiries/received").expect(200);
    expect(inbox.map((item: { _id: string }) => item._id)).toEqual([body._id]);
    expect(inbox[0].deletedBy).toBeUndefined();
    expect(inbox[0].updatedAt).toBe(body.updatedAt);
  });

  it("excludes a deleted inbox copy from unread enquiries and removes the record after both delete it", async () => {
    const owner = await signedInUser();
    const sender = await signedInUser();
    const listing = await createListing(owner.agent);
    const { body } = await sender.agent.post(`/api/enquiries/${listing._id}`)
      .send({ message: "Is this home still available to rent?" }).expect(201);
    const path = `/api/enquiries/${body._id}`;

    await owner.agent.delete(path).expect(204);
    expect((await owner.agent.get("/api/enquiries/received").expect(200)).body).toEqual([]);
    await owner.agent.post(`${path}/read`).expect(404);
    expect((await sender.agent.get("/api/enquiries/sent").expect(200)).body).toHaveLength(1);
    await sender.agent.delete(path).expect(204);
    expect(await EnquiryModel.exists({ _id: body._id })).toBeNull();
  });

  it("allows only participants to delete an enquiry", async () => {
    const owner = await signedInUser();
    const sender = await signedInUser();
    const stranger = await signedInUser();
    const listing = await createListing(owner.agent);
    const { body } = await sender.agent.post(`/api/enquiries/${listing._id}`)
      .send({ message: "Could you share the move-in date?" }).expect(201);
    const path = `/api/enquiries/${body._id}`;

    await api().delete(path).expect(401);
    await stranger.agent.delete(path).expect(404);
    expect((await owner.agent.get("/api/enquiries/received").expect(200)).body).toHaveLength(1);
    expect((await sender.agent.get("/api/enquiries/sent").expect(200)).body).toHaveLength(1);
  });
});

describe("GET /api/listings/cities", () => {
  it("counts listings per city (the last part of the address)", async () => {
    const { agent } = await signedInUser();
    await createListing(agent, { address: "Kakkanad, Kochi" });
    await createListing(agent, { address: "Fort Kochi, Kochi" });
    await createListing(agent, { address: "Kowdiar, Thiruvananthapuram" });

    const res = await api().get("/api/listings/cities");
    expect(res.status).toBe(200);
    expect(res.body.map((c: { city: string; count: number }) => [c.city, c.count])).toEqual([
      ["Kochi", 2],
      ["Thiruvananthapuram", 1],
    ]);
    expect(res.body[0].image).toMatch(/^https:/);
  });
});
