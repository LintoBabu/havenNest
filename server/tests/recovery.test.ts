import { afterEach, describe, expect, it, vi } from "vitest";
import { createHash, randomBytes } from "node:crypto";
import { UserModel } from "../src/features/users/user.model.js";
import { api, signedInUser } from "./helpers.js";

afterEach(() => vi.restoreAllMocks());

describe("account recovery", () => {
  it("lets a user who forgot their email sign in with their username", async () => {
    const { credentials, user } = await signedInUser({ username: "Meera" });
    const result = await api().post("/api/auth/sign-in")
      .send({ identifier: " MEERA ", password: credentials.password }).expect(200);
    expect(result.body._id).toBe(user._id);
  });

  it("emails a single-use reset link without revealing the account and invalidates old sessions", async () => {
    const { agent, credentials, user } = await signedInUser();
    const outbound = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ id: "queued" }), { status: 200 }));
    const known = await api().post("/api/auth/forgot-password").send({ identifier: credentials.username }).expect(202);
    const unknown = await api().post("/api/auth/forgot-password").send({ identifier: "missing@example.com" }).expect(202);
    expect(known.body).toEqual(unknown.body);
    await vi.waitFor(() => expect(outbound).toHaveBeenCalledTimes(1));
    const [, request] = outbound.mock.calls[0]!;
    const email = JSON.parse(request?.body as string);
    expect(email.to).toEqual([credentials.email]);
    const link = new URL(email.text.match(/https?:\/\/\S+/)![0]);
    const token = new URLSearchParams(link.hash.slice(1)).get("token");
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(known.body.message).not.toContain(token!);
    const stored = await UserModel.findById(user._id).select("+passwordResetHash");
    expect(stored?.passwordResetHash).toMatch(/^[a-f0-9]{64}$/);
    expect(stored?.passwordResetHash).not.toBe(token);

    const attempts = await Promise.all([
      api().post("/api/auth/reset-password").send({ token, password: "new-long-password" }),
      api().post("/api/auth/reset-password").send({ token, password: "new-long-password" }),
    ]);
    expect(attempts.map((response) => response.status).sort()).toEqual([204, 400]);
    await agent.get("/api/auth/me").expect(401);
    await api().post("/api/auth/sign-in").send({ email: credentials.email, password: credentials.password }).expect(401);
    await api().post("/api/auth/sign-in").send({ email: credentials.email, password: "new-long-password" }).expect(200);
  });

  it("rejects an expired reset token", async () => {
    const { user } = await signedInUser();
    const token = randomBytes(32).toString("hex");
    await UserModel.updateOne({ _id: user._id }, {
      passwordResetHash: createHash("sha256").update(token).digest("hex"),
      passwordResetExpiresAt: new Date(Date.now() - 1_000),
    });
    await api().post("/api/auth/reset-password").send({ token, password: "new-long-password" }).expect(400);
  });
});
