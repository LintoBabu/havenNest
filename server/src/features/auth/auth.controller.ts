import type { Request, Response } from "express";
import crypto from "node:crypto";
import { currentUserId } from "../../middleware/requireAuth.js";
import { httpError } from "../../utils/httpError.js";
import { hashPassword, verifyPassword } from "../../utils/password.js";
import { toPublicUser, UserModel } from "../users/user.model.js";
import { accountIdentity } from "./account-identity.js";
import type { GoogleSignInInput, SignInInput, SignUpInput } from "./auth.schemas.js";
import { endSession, startSession } from "./auth.session.js";
import { verifyGoogleIdentity } from "./firebase-identity.js";

export async function signUp(req: Request<unknown, unknown, SignUpInput>, res: Response) {
  const { username, displayName, email, password } = req.body;
  const user = await UserModel.create({ username, displayName: displayName || undefined, email, password: await hashPassword(password) });
  await startSession(res, user.id);
  res.status(201).json(toPublicUser(user));
}

export async function signIn(req: Request<unknown, unknown, SignInInput>, res: Response) {
  const { identifier, password } = req.body;
  const { filter, options } = accountIdentity(identifier);
  const user = await UserModel.findOne(filter, null, options).select("+password +sessionVersion");
  // Same message for an unknown email and a wrong password, so nobody can probe which emails exist
  if (!user || !(await verifyPassword(user.password, password))) {
    throw httpError(401, "Wrong email, username or password");
  }
  await startSession(res, user.id, user.sessionVersion);
  res.json(toPublicUser(user));
}

const usernameFromName = (name = "user") => {
  const base = name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24) || "user";
  return `${base}${crypto.randomBytes(2).toString("hex")}`;
};

export async function signInWithGoogle(req: Request<unknown, unknown, GoogleSignInInput>, res: Response) {
  const { email, name, avatar } = await verifyGoogleIdentity(req.body.idToken);
  const existing = await UserModel.findOne({ email }).select("+sessionVersion");
  if (existing) {
    await startSession(res, existing.id, existing.sessionVersion);
    return res.json(toPublicUser(existing));
  }

  // Google users never use this password; it only satisfies the schema
  const user = await UserModel.create({
    username: usernameFromName(name),
    displayName: name || undefined,
    email,
    password: await hashPassword(crypto.randomBytes(24).toString("hex")),
    avatar,
  });
  await startSession(res, user.id);
  res.status(201).json(toPublicUser(user));
}

export function signOut(_req: Request, res: Response) {
  endSession(res);
  res.json({ success: true, message: "Signed out" });
}

/** Returns the signed-in user, so the client can check its session is still valid. */
export async function getMe(req: Request, res: Response) {
  const user = await UserModel.findById(currentUserId(req));
  if (!user) throw httpError(401, "You are not signed in");
  res.json(toPublicUser(user));
}
