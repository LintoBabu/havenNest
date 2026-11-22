import { createHash, randomBytes } from "node:crypto";
import type { Request, RequestHandler, Response } from "express";
import type { z } from "zod";
import { getEnv } from "../../config/env.js";
import { httpError } from "../../utils/httpError.js";
import { hashPassword } from "../../utils/password.js";
import { UserModel } from "../users/user.model.js";
import { accountIdentity } from "./account-identity.js";
import type { ForgotPasswordSchema, ResetPasswordSchema } from "./auth.schemas.js";
import { endSession } from "./auth.session.js";

const RESET_LIFETIME_MS = 30 * 60_000;
const RESET_COOLDOWN_MS = 2 * 60_000;
const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

/** Cap unauthenticated recovery traffic per IP without relying on untrusted forwarding headers. */
export function limitRecoveryRequests(limit: number): RequestHandler {
  const counts = new Map<string, number>();
  let windowEnd = 0;
  return (req, _res, next) => {
    const now = Date.now();
    if (now >= windowEnd) {
      counts.clear();
      windowEnd = now + 15 * 60_000;
    }
    const ip = req.ip ?? "unknown";
    const count = counts.get(ip) ?? 0;
    if (count >= limit) return next(httpError(429, "Too many recovery attempts. Try again later."));
    counts.set(ip, count + 1);
    next();
  };
}

async function issueReset(identifier: string, apiKey: string, from: string, clientUrl: string) {
  const token = randomBytes(32).toString("hex");
  const hash = tokenHash(token);
  const now = Date.now();
  const { filter, options } = accountIdentity(identifier);
  const user = await UserModel.findOneAndUpdate(
    {
      ...filter,
      $or: [
        { passwordResetRequestedAt: { $exists: false } },
        { passwordResetRequestedAt: { $lte: new Date(now - RESET_COOLDOWN_MS) } },
      ],
    },
    { $set: {
      passwordResetHash: hash,
      passwordResetExpiresAt: new Date(now + RESET_LIFETIME_MS),
      passwordResetRequestedAt: new Date(now),
    } },
    { ...options, timestamps: false, returnDocument: "after" },
  ).select("email").lean();
  if (!user) return;

  const link = new URL("/reset-password", clientUrl);
  link.hash = new URLSearchParams({ token }).toString();
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        from,
        to: [user.email],
        subject: "Reset your HavenNest password",
        text: `Open this link to reset your HavenNest password. It expires in 30 minutes:\n\n${link.href}\n\nIf you did not request this, you can ignore this email.`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error("Mail provider rejected password reset message");
  } catch {
    await UserModel.updateOne(
      { _id: user._id, passwordResetHash: hash },
      { $unset: { passwordResetHash: 1, passwordResetExpiresAt: 1 } },
      { timestamps: false },
    );
    throw new Error("Password reset email delivery failed");
  }
}

export function requestPasswordReset(req: Request<unknown, unknown, z.infer<typeof ForgotPasswordSchema>>, res: Response) {
  const { RESEND_API_KEY, PASSWORD_RESET_FROM, CLIENT_URL, NODE_ENV } = getEnv();
  if (!RESEND_API_KEY || !PASSWORD_RESET_FROM || (NODE_ENV === "production" && new URL(CLIENT_URL).protocol !== "https:")) {
    throw httpError(503, "Password reset email is unavailable right now.");
  }

  res.status(202).json({ message: "If an account matches, a reset link will be sent to its email address." });
  void issueReset(req.body.identifier, RESEND_API_KEY, PASSWORD_RESET_FROM, CLIENT_URL).catch(() => {
    console.error("Could not complete a HavenNest password reset email request");
  });
}

export async function resetPassword(req: Request<unknown, unknown, z.infer<typeof ResetPasswordSchema>>, res: Response) {
  const { token, password } = req.body;
  const hash = tokenHash(token);
  const filter = () => ({ passwordResetHash: hash, passwordResetExpiresAt: { $gt: new Date() } });
  const invalid = () => httpError(400, "This password reset link is invalid or expired. Request a new one.");
  if (!(await UserModel.exists(filter()))) throw invalid();

  const newPassword = await hashPassword(password);
  const result = await UserModel.updateOne(filter(), {
    $set: { password: newPassword },
    $unset: { passwordResetHash: 1, passwordResetExpiresAt: 1, passwordResetRequestedAt: 1 },
    $inc: { sessionVersion: 1 },
  });
  if (!result.matchedCount) throw invalid();
  endSession(res);
  res.status(204).end();
}
