import { describe, expect, it } from "vitest";
import { api, signedInUser } from "./helpers.js";

describe("POST /api/auth/signup", () => {
  it("creates a user", async () => {
    const res = await api()
      .post("/api/auth/signup")
      .send({ username: "alice", email: "alice@test.com", password: "secret123" });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it("rejects missing fields with 400", async () => {
    const res = await api().post("/api/auth/signup").send({ username: "alice" });
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ success: false, statusCode: 400 });
  });

  it("rejects an invalid email", async () => {
    const res = await api()
      .post("/api/auth/signup")
      .send({ username: "alice", email: "not-an-email", password: "secret123" });
    expect(res.status).toBe(400);
  });

  it("rejects a short password", async () => {
    const res = await api()
      .post("/api/auth/signup")
      .send({ username: "alice", email: "alice@test.com", password: "123" });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/at least 6/);
  });

  it("returns 409 for a duplicate email", async () => {
    const body = { username: "alice", email: "alice@test.com", password: "secret123" };
    await api().post("/api/auth/signup").send(body).expect(201);
    const res = await api().post("/api/auth/signup").send({ ...body, username: "alice2" });
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/email/);
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await api()
      .post("/api/auth/signup")
      .set("Content-Type", "application/json")
      .send("{bad json");
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/signin", () => {
  it("returns the user without the password and sets an httpOnly cookie", async () => {
    await api()
      .post("/api/auth/signup")
      .send({ username: "bob", email: "bob@test.com", password: "secret123" });
    const res = await api().post("/api/auth/signin").send({ email: "BOB@test.com", password: "secret123" });

    expect(res.status).toBe(200);
    expect(res.body.username).toBe("bob");
    expect(res.body.password).toBeUndefined();
    const cookie = res.headers["set-cookie"][0];
    expect(cookie).toMatch(/access_token=/);
    expect(cookie).toMatch(/HttpOnly/);
  });

  it("gives the same error for a wrong password and an unknown email", async () => {
    await api()
      .post("/api/auth/signup")
      .send({ username: "bob", email: "bob@test.com", password: "secret123" });
    const wrongPassword = await api().post("/api/auth/signin").send({ email: "bob@test.com", password: "nope123" });
    const unknownEmail = await api().post("/api/auth/signin").send({ email: "ghost@test.com", password: "nope123" });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });
});

describe("POST /api/auth/google", () => {
  it("creates a new user on first sign-in, then signs the same user in", async () => {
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
    const res = await api().post("/api/auth/google").send({ name: "No Email" });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/signout", () => {
  it("clears the cookie so protected routes are blocked again", async () => {
    const { agent, user } = await signedInUser();
    await agent.get(`/api/user/listings/${user._id}`).expect(200);
    await agent.post("/api/auth/signout").expect(200);
    await agent.get(`/api/user/listings/${user._id}`).expect(401);
  });
});

describe("protected routes", () => {
  it("rejects requests without a cookie", async () => {
    const res = await api().post("/api/listing/create").send({});
    expect(res.status).toBe(401);
  });

  it("rejects a forged token", async () => {
    const res = await api()
      .post("/api/listing/create")
      .set("Cookie", "access_token=not.a.valid.token")
      .send({});
    expect(res.status).toBe(401);
  });

  it("blocks image uploads when not signed in", async () => {
    const res = await api().post("/api/upload/image");
    expect(res.status).toBe(401);
  });
});
