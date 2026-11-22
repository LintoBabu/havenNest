import { z } from "zod";
import { ApiError } from "@/lib/api-client";

export const accountFields = {
  displayName: z.string().trim().max(60, "At most 60 characters"),
  username: z.string().trim().min(3, "At least 3 characters").max(30, "At most 30 characters")
    .regex(/^[a-zA-Z0-9_.-]+$/, "Letters, numbers, dots, dashes and underscores only"),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
};

export const signInIdentifier = z.string().trim().max(254).pipe(
  z.union([accountFields.email, accountFields.username], { error: "Enter a valid email or username" }),
);

export function accountConflictField(error: unknown) {
  if (error instanceof ApiError && error.status === 409 && (error.field === "username" || error.field === "email")) {
    return error.field;
  }
}
