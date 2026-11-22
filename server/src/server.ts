import mongoose from "mongoose";
import { createApp } from "./app.js";
import { getEnv } from "./config/env.js";
import { UserModel } from "./features/users/user.model.js";

async function main() {
  const env = getEnv();

  await mongoose.connect(env.MONGO_URI, { dbName: env.MONGO_DB_NAME });
  await UserModel.init();
  console.log("Connected to MongoDB");

  const server = createApp().listen(env.PORT, () => {
    console.log(`API running on http://localhost:${env.PORT}`);
  });

  // Close connections cleanly on Ctrl+C or container stop
  const shutdown = async () => {
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err: Error) => {
  console.error(err.message);
  process.exit(1);
});
