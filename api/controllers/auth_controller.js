import bcryptjs from "bcryptjs";
import crypto from "node:crypto";
import User from "../models/user_model.js";
import { errorHandler } from "../utils/error.js";
import { cookieOptions, EMAIL_RE, sendAuthResponse } from "../utils/auth.js";

export const signup = async (req, res, next) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return next(errorHandler(400, "Username, email and password are required"));
  }
  if (!EMAIL_RE.test(email)) return next(errorHandler(400, "Please enter a valid email"));
  if (password.length < 6) {
    return next(errorHandler(400, "Password must be at least 6 characters"));
  }
  try {
    const hashedPassword = await bcryptjs.hash(password, 10);
    await User.create({ username, email, password: hashedPassword });
    res.status(201).json({ success: true, message: "User created successfully" });
  } catch (error) {
    next(error);
  }
};

export const signin = async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) return next(errorHandler(400, "Email and password are required"));
  try {
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    // Same message for unknown email and wrong password, so attackers can't probe which emails exist
    const valid = user && (await bcryptjs.compare(password, user.password));
    if (!valid) return next(errorHandler(401, "Wrong email or password"));
    sendAuthResponse(res, user);
  } catch (error) {
    next(error);
  }
};

const makeUsername = (name) => {
  const base = (name || "user").replace(/\s+/g, "").toLowerCase().slice(0, 24) || "user";
  return base + crypto.randomBytes(2).toString("hex");
};

export const google = async (req, res, next) => {
  const { email, name, photo } = req.body;
  if (!email || !EMAIL_RE.test(email)) return next(errorHandler(400, "A valid email is required"));
  try {
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) return sendAuthResponse(res, existing);

    const randomPassword = crypto.randomBytes(16).toString("hex");
    const user = await User.create({
      username: makeUsername(name),
      email,
      password: await bcryptjs.hash(randomPassword, 10),
      avatar: photo,
    });
    sendAuthResponse(res, user, 201);
  } catch (error) {
    next(error);
  }
};

export const signOut = (req, res) => {
  const { maxAge, ...options } = cookieOptions(); // eslint-disable-line no-unused-vars
  res.clearCookie("access_token", options);
  res.status(200).json({ success: true, message: "Signed out" });
};
