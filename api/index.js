import "dotenv/config"; // must be the first import so every module sees the env vars
import mongoose from "mongoose";
import app from "./app.js";

const required = ["MONGO", "JWT_SECRET"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(", ")}. See .env.example.`);
  process.exit(1);
}

const PORT = process.env.PORT || 3000;

try {
  await mongoose.connect(process.env.MONGO);
  console.log("Connected to MongoDB");
} catch (err) {
  console.error("Could not connect to MongoDB:", err.message);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
