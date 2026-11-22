import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    setupFiles: ["tests/setup.js"],
    environment: "node",
    // The database is shared, so test files run one after another
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 120000, // first run downloads a MongoDB binary
  },
});
