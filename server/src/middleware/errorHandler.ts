import type { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { getEnv } from "../config/env.js";
import { httpError, HttpError } from "../utils/httpError.js";

export const notFound: RequestHandler = (_req, _res, next) => next(httpError(404, "Route not found"));

type ErrorLike = Error & {
  code?: number;
  keyValue?: Record<string, unknown>;
  type?: string;
  statusCode?: number;
};

/** Maps any thrown error to a status code and a message that is safe to show to users. */
function describe(err: ErrorLike): { statusCode: number; message: string; field?: string } {
  if (err instanceof HttpError) return { statusCode: err.statusCode, message: err.message };
  if (err instanceof ZodError) {
    return { statusCode: 400, message: err.issues.map((i) => i.message).join(", ") };
  }
  if (err instanceof mongoose.Error.ValidationError) {
    return { statusCode: 400, message: Object.values(err.errors).map((e) => e.message).join(", ") };
  }
  if (err instanceof mongoose.Error.CastError) return { statusCode: 404, message: "Resource not found" };
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0];
    return { statusCode: 409, message: `That ${field ?? "value"} is already in use`, field };
  }
  if (err.type === "entity.parse.failed") return { statusCode: 400, message: "Invalid JSON body" };
  if (err.statusCode && err.statusCode < 500) return { statusCode: err.statusCode, message: err.message };
  return { statusCode: 500, message: "Internal Server Error" };
}

/** Always responds with `{ success: false, statusCode, message }`. */
export const errorHandler: ErrorRequestHandler = (err: ErrorLike, _req, res, _next) => {
  const { statusCode, message, field } = describe(err);
  if (statusCode === 500 && getEnv().NODE_ENV !== "test") console.error(err);
  res.status(statusCode).json({ success: false, statusCode, message, field });
};
