import { z } from "zod";
import { displayNameSchema, emailSchema, passwordSchema, usernameSchema } from "../users/user.schemas.js";

export const SignUpSchema = z.object({
  username: usernameSchema,
  displayName: displayNameSchema.optional(),
  email: emailSchema,
  password: passwordSchema,
});

const identifierSchema = z.string().trim().max(254)
  .pipe(z.union([emailSchema, usernameSchema], { error: "Enter a valid email or username" }));

export const SignInSchema = z
  .object({
    identifier: identifierSchema.optional(),
    email: emailSchema.optional(),
    password: z.string({ error: "Password is required" }).min(1, "Password is required"),
  })
  .transform(({ identifier, email, password }) => ({ identifier: identifier ?? email ?? "", password }))
  .refine((input) => input.identifier.length > 0, { message: "Enter your email or username", path: ["identifier"] });

export const ForgotPasswordSchema = z.object({ identifier: identifierSchema });
export const ResetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/, "Invalid password reset link"),
  password: passwordSchema,
});

export const GoogleSignInSchema = z.object({
  idToken: z.string().min(1).max(8192),
});

export type SignUpInput = z.infer<typeof SignUpSchema>;
export type SignInInput = z.infer<typeof SignInSchema>;
export type GoogleSignInInput = z.infer<typeof GoogleSignInSchema>;
