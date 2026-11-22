import jwt from "jsonwebtoken";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: SEVEN_DAYS_MS,
});

/** Signs a JWT for the user, sets it as an httpOnly cookie and returns the user without the password. */
export const sendAuthResponse = (res, user, statusCode = 200) => {
  const token = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  const { password, ...rest } = user.toObject(); // eslint-disable-line no-unused-vars
  return res.cookie("access_token", token, cookieOptions()).status(statusCode).json(rest);
};

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
