import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    setupFiles: ["tests/setup.ts"],
    environment: "node",
    env: {
      NODE_ENV: "test",
      JWT_SECRET: "test-secret-at-least-16-chars",
      MONGO_URI: "set-in-setup",
      FIREBASE_PROJECT_ID: "haven-test",
      RESEND_API_KEY: "test-mail-key",
      PASSWORD_RESET_FROM: "HavenNest Test <reset@example.com>",
    },
    // The database is shared, so test files run one after another
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 120_000, // the first run downloads a MongoDB binary
  },
});
