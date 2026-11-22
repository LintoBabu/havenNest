import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { validateBody } from "../../middleware/validate.js";
import { getMe, signIn, signInWithGoogle, signOut, signUp } from "./auth.controller.js";
import { GoogleSignInSchema, SignInSchema, SignUpSchema } from "./auth.schemas.js";

export const authRoutes = Router();

authRoutes.post("/sign-up", validateBody(SignUpSchema), signUp);
authRoutes.post("/sign-in", validateBody(SignInSchema), signIn);
authRoutes.post("/google", validateBody(GoogleSignInSchema), signInWithGoogle);
authRoutes.post("/sign-out", signOut);
authRoutes.get("/me", requireAuth, getMe);
