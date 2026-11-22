import type { RequestHandler } from "express";
import { verifySessionToken } from "../features/auth/auth.session.js";
import { httpError } from "../utils/httpError.js";

/** Rejects the request unless it carries a valid session cookie. Sets `req.user = { id }`. */
export const requireAuth: RequestHandler = async (req, _res, next) => {
  const token: string | undefined = req.cookies?.access_token;
  if (!token) return next(httpError(401, "You are not signed in"));

  const userId = await verifySessionToken(token);
  if (!userId) return next(httpError(401, "Your session has expired, please sign in again"));

  req.user = { id: userId };
  next();
};

/** The signed-in user's id. Only call this in handlers behind `requireAuth`. */
export const currentUserId = (req: Express.Request): string => {
  if (!req.user) throw httpError(401, "You are not signed in");
  return req.user.id;
};
