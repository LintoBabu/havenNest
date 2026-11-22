import express from "express";
import mongoose from "mongoose";
import { createApp } from "./src/app.js";
import { getEnv } from "./src/config/env.js";
import { UserModel } from "./src/features/users/user.model.js";
import { errorHandler } from "./src/middleware/errorHandler.js";

let databaseReady: Promise<void> | undefined;

function connectDatabase() {
  const env = getEnv();
  databaseReady ??= mongoose.connect(env.MONGO_URI, {
    dbName: env.MONGO_DB_NAME,
    maxPoolSize: 5,
    maxIdleTimeMS: 60_000,
    serverSelectionTimeoutMS: 5_000,
  })
    .then(async () => { await UserModel.init(); })
    .catch((error: unknown) => {
      databaseReady = undefined;
      throw error;
    });
  return databaseReady;
}

const app = express();
app.disable("x-powered-by");
app.use(async (_req, _res, next) => {
  await connectDatabase();
  next();
});
app.use(createApp());
app.use(errorHandler);

export default app;
