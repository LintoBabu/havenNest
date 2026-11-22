import { z } from "zod";

export const usernameSchema = z
  .string({ error: "Username is required" })
  .trim()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must be at most 30 characters")
  .regex(/^[a-zA-Z0-9_.-]+$/, "Username can only use letters, numbers, dots, dashes and underscores");

export const emailSchema = z.email({ error: "Please enter a valid email" }).trim().toLowerCase();

export const passwordSchema = z
  .string({ error: "Password is required" })
  .min(6, "Password must be at least 6 characters")
  .max(128, "Password must be at most 128 characters");

export const UpdateUserSchema = z
  .object({
    username: usernameSchema.optional(),
    email: emailSchema.optional(),
    password: passwordSchema.optional(),
    avatar: z.url({ error: "Avatar must be a URL" }).optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), "Nothing to update");

export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
