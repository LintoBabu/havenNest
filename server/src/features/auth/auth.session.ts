import type { CookieOptions, Response } from "express";
import { jwtVerify, SignJWT } from "jose";
import { getEnv } from "../../config/env.js";

export const SESSION_COOKIE = "access_token";
const SESSION_DAYS = 7;
const ALGORITHM = "HS256";

const secretKey = () => new TextEncoder().encode(getEnv().JWT_SECRET);

const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: "lax",
  secure: getEnv().NODE_ENV === "production",
  path: "/",
});

/** Signs a JWT for the user and stores it in an httpOnly cookie (JavaScript can't read it). */
export async function startSession(res: Response, userId: string) {
  const token = await new SignJWT()
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000 });
}

export function endSession(res: Response) {
  res.clearCookie(SESSION_COOKIE, cookieOptions());
}

/** Returns the user id inside a valid token, or null if it's missing, forged or expired. */
export async function verifySessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: [ALGORITHM] });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
