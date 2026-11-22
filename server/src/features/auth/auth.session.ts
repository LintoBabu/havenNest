import type { CookieOptions, Response } from "express";
import jwt from "jsonwebtoken";
import { getEnv } from "../../config/env.js";

export const SESSION_COOKIE = "access_token";
const SESSION_DAYS = 7;

const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: "lax",
  secure: getEnv().NODE_ENV === "production",
  path: "/",
});

/** Signs a JWT for the user and stores it in an httpOnly cookie (JavaScript can't read it). */
export function startSession(res: Response, userId: string) {
  const token = jwt.sign({ sub: userId }, getEnv().JWT_SECRET, { expiresIn: `${SESSION_DAYS}d` });
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000 });
}

export function endSession(res: Response) {
  res.clearCookie(SESSION_COOKIE, cookieOptions());
}

/** Returns the user id inside a valid token, or null if it's missing, forged or expired. */
export function verifySessionToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, getEnv().JWT_SECRET);
    return typeof payload === "object" && typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}
