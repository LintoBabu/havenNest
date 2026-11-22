import { describe, expect, it } from "vitest";
import { api, createListing, signedInUser } from "./helpers.js";

describe("PATCH /api/users/:id", () => {
  it("updates the username and never returns the password", async () => {
    const { agent, user } = await signedInUser();
    const res = await agent.patch(`/api/users/${user._id}`).send({ username: "newname" });
    expect(res.status).toBe(200);
    expect(res.body.username).toBe("newname");
    expect(res.body.password).toBeUndefined();
  });

  it("keeps the old password unless a new one is sent", async () => {
    const { agent, user, credentials } = await signedInUser();
    await agent.patch(`/api/users/${user._id}`).send({ username: "renamed" }).expect(200);
    await api().post("/api/auth/sign-in").send({ email: credentials.email, password: credentials.password }).expect(200);

    await agent
      .patch(`/api/users/${user._id}`)
      .send({ password: "brandnew1", currentPassword: credentials.password })
      .expect(200);
    await api().post("/api/auth/sign-in").send({ email: credentials.email, password: "brandnew1" }).expect(200);
    await api().post("/api/auth/sign-in").send({ email: credentials.email, password: credentials.password }).expect(401);
  });

  it("requires the correct current password to change the password", async () => {
    const { agent, user } = await signedInUser();
    const missing = await agent.patch(`/api/users/${user._id}`).send({ password: "brandnew1" });
    expect(missing.status).toBe(400);
    expect(missing.body.message).toMatch(/current password/);

    const wrong = await agent.patch(`/api/users/${user._id}`).send({ password: "brandnew1", currentPassword: "nope123" });
    expect(wrong.status).toBe(400);
    expect(wrong.body.message).toMatch(/incorrect/);
  });

  it("never returns the password hash, even after a password change", async () => {
    const { agent, user, credentials } = await signedInUser();
    const res = await agent
      .patch(`/api/users/${user._id}`)
      .send({ password: "brandnew1", currentPassword: credentials.password });
    expect(res.body.password).toBeUndefined();
  });

  it("rejects an empty update", async () => {
    const { agent, user } = await signedInUser();
    await agent.patch(`/api/users/${user._id}`).send({}).expect(400);
  });

  it("forbids updating another account", async () => {
    const { agent } = await signedInUser();
    const other = await signedInUser();
    await agent.patch(`/api/users/${other.user._id}`).send({ username: "hacked" }).expect(403);
  });

  it("returns 409 when the new email is taken", async () => {
    const { agent, user, credentials } = await signedInUser();
    const other = await signedInUser();
    const res = await agent.patch(`/api/users/${user._id}`).send({
      email: other.user.email.toUpperCase(), currentPassword: credentials.password,
    }).expect(409);
    expect(res.body.field).toBe("email");
  });

  it("requires the correct current password to change the recovery email", async () => {
    const { agent, user, credentials } = await signedInUser();
    const url = `/api/users/${user._id}`;
    const email = "new@example.test";
    await agent.patch(url).send({ email }).expect(400);
    await agent.patch(url).send({ email, currentPassword: "incorrect" }).expect(400);
    const changed = await agent.patch(url).send({ email, currentPassword: credentials.password }).expect(200);
    expect(changed.body.email).toBe(email);
  });

  it("rejects another account's username in a different case, but permits changing your own casing", async () => {
    const { agent, user } = await signedInUser({ username: "original" });
    await signedInUser({ username: "another" });
    const url = `/api/users/${user._id}`;
    const conflict = await agent.patch(url).send({ username: "ANOTHER" }).expect(409);
    expect(conflict.body.field).toBe("username");
    const updated = await agent.patch(url).send({ username: "ORIGINAL" }).expect(200);
    expect(updated.body.username).toBe("ORIGINAL");
  });

  it("sets an optional display name on an older account and lets its owner clear it", async () => {
    const { agent, user } = await signedInUser();
    const url = `/api/users/${user._id}`;
    const updated = await agent.patch(url).send({ displayName: "  Anu Varghese " }).expect(200);
    expect(updated.body.displayName).toBe("Anu Varghese");
    expect((await agent.get(url).expect(200)).body.displayName).toBe("Anu Varghese");
    const cleared = await agent.patch(url).send({ displayName: "" }).expect(200);
    expect(cleared.body.displayName).toBeUndefined();
    expect(cleared.body.username).toBe(user.username);
  });
});

describe("DELETE /api/users/:id", () => {
  it("deletes the account and all of its listings, and signs out", async () => {
    const { agent, user } = await signedInUser();
    const listing = await createListing(agent);
    await agent.delete(`/api/users/${user._id}`).expect(200);
    await api().get(`/api/listings/${listing._id}`).expect(404);
    await agent.get("/api/auth/me").expect(401);
  });

  it("forbids deleting another account", async () => {
    const { agent } = await signedInUser();
    const other = await signedInUser();
    await agent.delete(`/api/users/${other.user._id}`).expect(403);
  });
});

describe("user listings and contact info", () => {
  it("shows signed-in visitors a member's name and listings without private account data", async () => {
    const me = await signedInUser();
    const member = await signedInUser();
    await member.agent.patch(`/api/users/${member.user._id}`).send({ displayName: "Anu Varghese" }).expect(200);
    const listing = await createListing(member.agent);
    await createListing(me.agent);

    const url = `/api/users/${member.user._id}/profile`;
    const res = await me.agent.get(url).expect(200);
    expect(res.body.member).toMatchObject({ _id: member.user._id, displayName: "Anu Varghese", username: member.user.username });
    expect(Object.keys(res.body.member).sort()).toEqual(["_id", "avatar", "createdAt", "displayName", "username"]);
    expect(res.body.listings.map((item: { _id: string }) => item._id)).toEqual([listing._id]);
    await api().get(url).expect(401);
  });

  it("lists only my own listings", async () => {
    const me = await signedInUser();
    const other = await signedInUser();
    await createListing(me.agent);
    await createListing(other.agent);
    const res = await me.agent.get(`/api/users/${me.user._id}/listings`);
    expect(res.body).toHaveLength(1);
    await me.agent.get(`/api/users/${other.user._id}/listings`).expect(403);
  });

  it("shows a landlord's contact info to signed-in users only", async () => {
    const me = await signedInUser();
    const landlord = await signedInUser();
    const res = await me.agent.get(`/api/users/${landlord.user._id}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe(landlord.user.email);
    expect(res.body.password).toBeUndefined();
    await api().get(`/api/users/${landlord.user._id}`).expect(401);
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
