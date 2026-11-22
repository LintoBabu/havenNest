import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { currentUserId } from "../../middleware/requireAuth.js";
import { httpError } from "../../utils/httpError.js";
import { toPublicUser, UserModel } from "../users/user.model.js";
import type { GoogleSignInInput, SignInInput, SignUpInput } from "./auth.schemas.js";
import { endSession, startSession } from "./auth.session.js";

const BCRYPT_ROUNDS = 10;

export async function signUp(req: Request<unknown, unknown, SignUpInput>, res: Response) {
  const { username, email, password } = req.body;
  const user = await UserModel.create({
    username,
    email,
    password: await bcrypt.hash(password, BCRYPT_ROUNDS),
  });
  startSession(res, user.id);
  res.status(201).json(toPublicUser(user));
}

export async function signIn(req: Request<unknown, unknown, SignInInput>, res: Response) {
  const { email, password } = req.body;
  const user = await UserModel.findOne({ email }).select("+password");
  // Same message for an unknown email and a wrong password, so nobody can probe which emails exist
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw httpError(401, "Wrong email or password");
  }
  startSession(res, user.id);
  res.json(toPublicUser(user));
}

const usernameFromName = (name = "user") => {
  const base = name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24) || "user";
  return `${base}${crypto.randomBytes(2).toString("hex")}`;
};

export async function signInWithGoogle(req: Request<unknown, unknown, GoogleSignInInput>, res: Response) {
  const { email, name, photo } = req.body;
  const existing = await UserModel.findOne({ email });
  if (existing) {
    startSession(res, existing.id);
    return res.json(toPublicUser(existing));
  }

  // Google users never use this password; it only satisfies the schema
  const user = await UserModel.create({
    username: usernameFromName(name),
    email,
    password: await bcrypt.hash(crypto.randomBytes(24).toString("hex"), BCRYPT_ROUNDS),
    avatar: photo,
  });
  startSession(res, user.id);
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
