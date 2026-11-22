import { describe, expect, it } from "vitest";
import { api, signedInUser } from "./helpers.js";

const alice = { username: "alice", email: "alice@test.com", password: "secret123" };

describe("POST /api/auth/sign-up", () => {
  it("creates the user, signs them in, and never returns the password", async () => {
    const res = await api().post("/api/auth/sign-up").send(alice);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ username: "alice", email: "alice@test.com" });
    expect(res.body.password).toBeUndefined();
    expect(res.body.avatar).toMatch(/dicebear.*notionists/);
    expect(res.headers["set-cookie"]?.[0]).toMatch(/access_token=.*HttpOnly/);
  });

  it.each([
    ["missing fields", { username: "alice" }, /required/i],
    ["an invalid email", { ...alice, email: "not-an-email" }, /valid email/],
    ["a short password", { ...alice, password: "123" }, /at least 6/],
    ["a username with spaces", { ...alice, username: "al ice" }, /letters, numbers/],
  ])("rejects %s with 400", async (_label, body, message) => {
    const res = await api().post("/api/auth/sign-up").send(body);
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ success: false, statusCode: 400 });
    expect(res.body.message).toMatch(message);
  });

  it("returns 409 for a duplicate email (case-insensitive)", async () => {
    await api().post("/api/auth/sign-up").send(alice).expect(201);
    const res = await api()
      .post("/api/auth/sign-up")
      .send({ ...alice, username: "alice2", email: "ALICE@test.com" });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/email/);
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await api().post("/api/auth/sign-up").set("Content-Type", "application/json").send("{bad json");
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/sign-in", () => {
  it("signs in with the right password", async () => {
    await api().post("/api/auth/sign-up").send(alice);
    const res = await api().post("/api/auth/sign-in").send({ email: "Alice@Test.com", password: alice.password });
    expect(res.status).toBe(200);
    expect(res.body.username).toBe("alice");
    expect(res.body.password).toBeUndefined();
  });

  it("gives the same error for a wrong password and an unknown email", async () => {
    await api().post("/api/auth/sign-up").send(alice);
    const wrongPassword = await api().post("/api/auth/sign-in").send({ email: alice.email, password: "nope123" });
    const unknownEmail = await api().post("/api/auth/sign-in").send({ email: "ghost@test.com", password: "nope123" });
    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });
});

describe("POST /api/auth/google", () => {
  it("creates a user on first sign-in, then signs the same user in", async () => {
    const body = { name: "Carol Smith", email: "carol@test.com", photo: "https://example.com/c.jpg" };
    const first = await api().post("/api/auth/google").send(body);
    expect(first.status).toBe(201);
    expect(first.body.username).toMatch(/^carolsmith[0-9a-f]{4}$/);
    expect(first.body.avatar).toBe(body.photo);

    const second = await api().post("/api/auth/google").send(body);
    expect(second.status).toBe(200);
    expect(second.body._id).toBe(first.body._id);
  });

  it("requires a valid email", async () => {
    await api().post("/api/auth/google").send({ name: "No Email" }).expect(400);
  });
});

describe("session", () => {
  it("GET /me returns the signed-in user", async () => {
    const { agent, user } = await signedInUser();
    const res = await agent.get("/api/auth/me");
    expect(res.status).toBe(200);
    expect(res.body._id).toBe(user._id);
  });

  it("sign-out clears the cookie so protected routes are blocked again", async () => {
    const { agent } = await signedInUser();
    await agent.get("/api/auth/me").expect(200);
    await agent.post("/api/auth/sign-out").expect(200);
    await agent.get("/api/auth/me").expect(401);
  });

  it("rejects requests without a cookie", async () => {
    await api().get("/api/auth/me").expect(401);
    await api().post("/api/listings").send({}).expect(401);
  });

  it("rejects a forged token", async () => {
    await api().get("/api/auth/me").set("Cookie", "access_token=not.a.valid.token").expect(401);
  });
});

describe("uploads", () => {
  it("requires sign-in", async () => {
    await api().post("/api/uploads").expect(401);
  });

  it("rejects a request with no image", async () => {
    const { agent } = await signedInUser();
    const res = await agent.post("/api/uploads");
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/No image/);
  });

  it("rejects non-image files", async () => {
    const { agent } = await signedInUser();
    const res = await agent.post("/api/uploads").attach("image", Buffer.from("hello"), {
      filename: "notes.txt",
      contentType: "text/plain",
    });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Only JPG/);
  });

  it("returns 503 when Cloudinary is not configured", async () => {
    const { agent } = await signedInUser();
    const res = await agent.post("/api/uploads").attach("image", Buffer.from([0xff, 0xd8, 0xff]), {
      filename: "photo.jpg",
      contentType: "image/jpeg",
    });
    expect(res.status).toBe(503);
  });
});
