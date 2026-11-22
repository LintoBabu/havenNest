import { z } from "zod";
import { emailSchema, passwordSchema, usernameSchema } from "../users/user.schemas.js";

export const SignUpSchema = z.object({
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const SignInSchema = z.object({
  email: emailSchema,
  password: z.string({ error: "Password is required" }).min(1, "Password is required"),
});

export const GoogleSignInSchema = z.object({
  email: emailSchema,
  name: z.string().trim().max(100).optional(),
  photo: z.url().optional(),
});

export type SignUpInput = z.infer<typeof SignUpSchema>;
export type SignInInput = z.infer<typeof SignInSchema>;
export type GoogleSignInInput = z.infer<typeof GoogleSignInSchema>;
