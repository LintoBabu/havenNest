import { describe, expect, it } from "vitest";
import { api, createListing, signedInUser } from "./helpers.js";

describe("updating a user", () => {
  it("updates the username and returns the user without the password", async () => {
    const { agent, user } = await signedInUser();
    const res = await agent.post(`/api/user/update/${user._id}`).send({ username: "newname" });
    expect(res.status).toBe(200);
    expect(res.body.username).toBe("newname");
    expect(res.body.password).toBeUndefined();
  });

  it("keeps the old password when none is sent, and changes it when one is", async () => {
    const { agent, user, credentials } = await signedInUser();
    await agent.post(`/api/user/update/${user._id}`).send({ username: "renamed" }).expect(200);
    await api().post("/api/auth/signin").send({ email: credentials.email, password: credentials.password }).expect(200);

    await agent.post(`/api/user/update/${user._id}`).send({ password: "brandnew1" }).expect(200);
    await api().post("/api/auth/signin").send({ email: credentials.email, password: "brandnew1" }).expect(200);
    await api().post("/api/auth/signin").send({ email: credentials.email, password: credentials.password }).expect(401);
  });

  it("forbids updating another account", async () => {
    const { agent } = await signedInUser();
    const other = await signedInUser();
    await agent.post(`/api/user/update/${other.user._id}`).send({ username: "hacked" }).expect(403);
  });

  it("returns 409 when the new email is taken", async () => {
    const { agent, user } = await signedInUser();
    const other = await signedInUser();
    const res = await agent.post(`/api/user/update/${user._id}`).send({ email: other.user.email });
    expect(res.status).toBe(409);
  });
});

describe("deleting a user", () => {
  it("deletes the account and all of its listings", async () => {
    const { agent, user } = await signedInUser();
    const listing = await createListing(agent);
    await agent.delete(`/api/user/delete/${user._id}`).expect(200);
    await api().get(`/api/listing/get/${listing._id}`).expect(404);
  });

  it("forbids deleting another account", async () => {
    const { agent } = await signedInUser();
    const other = await signedInUser();
    await agent.delete(`/api/user/delete/${other.user._id}`).expect(403);
  });
});

describe("user listings and contact info", () => {
  it("lists only my own listings", async () => {
    const me = await signedInUser();
    const other = await signedInUser();
    await createListing(me.agent);
    await createListing(other.agent);
    const res = await me.agent.get(`/api/user/listings/${me.user._id}`);
    expect(res.body).toHaveLength(1);
    await me.agent.get(`/api/user/listings/${other.user._id}`).expect(403);
  });

  it("shows a landlord's public contact info without the password", async () => {
    const me = await signedInUser();
    const landlord = await signedInUser();
    const res = await me.agent.get(`/api/user/${landlord.user._id}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe(landlord.user.email);
    expect(res.body.password).toBeUndefined();
  });
});

describe("misc", () => {
  it("has a health check", async () => {
    await api().get("/api/health").expect(200, { status: "ok" });
  });

  it("returns JSON 404 for unknown API routes", async () => {
    const res = await api().get("/api/nope");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
