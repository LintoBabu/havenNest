import { createRemoteJWKSet, jwtVerify } from "jose";
import { getEnv } from "../../config/env.js";
import { httpError } from "../../utils/httpError.js";
import { emailSchema } from "../users/user.schemas.js";

const signingKeys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

export async function verifyGoogleIdentity(token: string) {
  const projectId = getEnv().FIREBASE_PROJECT_ID;
  if (!projectId) throw httpError(503, "Google sign-in is unavailable right now");
  try {
    const { payload } = await jwtVerify(token, signingKeys, {
      algorithms: ["RS256"],
      audience: projectId,
      issuer: `https://securetoken.google.com/${projectId}`,
      requiredClaims: ["exp", "iat", "sub", "auth_time"],
      maxTokenAge: "5 minutes",
    });
    const provider = payload.firebase as { sign_in_provider?: string } | undefined;
    const email = emailSchema.parse(payload.email);
    const now = Math.floor(Date.now() / 1000);
    if (!payload.sub || payload.sub.length > 128 || payload.email_verified !== true || provider?.sign_in_provider !== "google.com" ||
      typeof payload.auth_time !== "number" || payload.auth_time > now || payload.auth_time < now - 300) {
      throw new Error("Invalid Google identity");
    }
    const picture = typeof payload.picture === "string" ? URL.parse(payload.picture) : null;
    return {
      email,
      name: typeof payload.name === "string" ? payload.name.trim().slice(0, 60) : undefined,
      avatar: picture?.protocol === "https:" && picture.hostname.endsWith(".googleusercontent.com")
        ? picture.href
        : undefined,
    };
  } catch {
    throw httpError(401, "Could not verify your Google sign-in");
  }
}
