import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  MONGO_URI: z.string().min(1, "MONGO_URI is required"),
  MONGO_DB_NAME: z.string().trim().min(1).optional(),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
  CLIENT_URL: z.string().url().default("http://localhost:5173"),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  BLOB_READ_WRITE_TOKEN: z.string().trim().optional(),
  FIREBASE_PROJECT_ID: z.string().trim().optional(),
  RESEND_API_KEY: z.string().trim().optional(),
  PASSWORD_RESET_FROM: z.string().trim().optional(),
});

export type Env = z.infer<typeof EnvSchema>;

let cached: Env | undefined;

/** Validated configuration. Throws a readable error listing every missing or invalid variable. */
export function getEnv(): Env {
  if (cached) return cached;
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const parsed = EnvSchema.safeParse({
    ...process.env,
    MONGO_URI: process.env.MONGO_URI ?? process.env.MONGODB_URI,
    CLIENT_URL: process.env.CLIENT_URL ?? (vercelHost ? `https://${vercelHost}` : undefined),
  });
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment variables (see server/.env.example):\n${problems}`);
  }
  cached = parsed.data;
  return cached;
}

export const isCloudinaryConfigured = () => {
  const env = getEnv();
  return Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
};
