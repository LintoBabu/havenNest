import { describe, expect, it, vi } from "vitest";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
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
    expect(res.body.field).toBe("email");
    expect(res.body.message).toMatch(/email/);
  });

  it("enforces case-insensitive username uniqueness even on concurrent sign-ups", async () => {
    const responses = await Promise.all([
      api().post("/api/auth/sign-up").send(alice),
      api().post("/api/auth/sign-up").send({ ...alice, username: " ALICE ", email: "other@test.com" }),
    ]);
    expect(responses.map((res) => res.status).sort()).toEqual([201, 409]);
    expect(responses.find((res) => res.status === 409)?.body.field).toBe("username");
  });

  it("allows two accounts to share an optional display name", async () => {
    const first = await api().post("/api/auth/sign-up").send({ ...alice, displayName: "  Alice Rao  " }).expect(201);
    const second = await api().post("/api/auth/sign-up").send({
      ...alice,
      username: "alice.rao",
      email: "other@test.com",
      displayName: "Alice Rao",
    }).expect(201);
    expect(first.body.displayName).toBe("Alice Rao");
    expect(second.body.displayName).toBe("Alice Rao");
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
  it("verifies the signed Firebase identity before creating or resuming a Google account", async () => {
    const { publicKey, privateKey } = await generateKeyPair("RS256");
    const key = { ...await exportJWK(publicKey), kid: "test-key", alg: "RS256", use: "sig" };
    const getKeys = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({ keys: [key] }));
    const picture = "https://lh3.googleusercontent.com/photo";
    const token = (audience: string, emailVerified: boolean) => new SignJWT({
      email: "carol@test.com",
      email_verified: emailVerified,
      name: "Carol Smith",
      picture,
      auth_time: Math.floor(Date.now() / 1000),
      firebase: { sign_in_provider: "google.com" },
    }).setProtectedHeader({ alg: "RS256", kid: key.kid })
      .setAudience(audience).setIssuer("https://securetoken.google.com/haven-test")
      .setSubject("google-user").setIssuedAt().setExpirationTime("5m").sign(privateKey);
    try {
      await api().post("/api/auth/google").send({ idToken: await token("other-project", true) }).expect(401);
      await api().post("/api/auth/google").send({ idToken: await token("haven-test", false) }).expect(401);
      const body = { idToken: await token("haven-test", true) };
      const first = await api().post("/api/auth/google").send(body).expect(201);
      expect(first.body).toMatchObject({ displayName: "Carol Smith", avatar: picture });
      expect(first.body.username).toMatch(/^carolsmith[0-9a-f]{4}$/);
      const second = await api().post("/api/auth/google").send(body).expect(200);
      expect(second.body._id).toBe(first.body._id);
    } finally {
      getKeys.mockRestore();
    }
  });

  it("rejects a Google profile submitted without a signed token", async () => {
    await api().post("/api/auth/google").send({ email: "carol@test.com" }).expect(400);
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
