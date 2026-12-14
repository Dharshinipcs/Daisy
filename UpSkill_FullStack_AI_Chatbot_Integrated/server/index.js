import mongoose from "mongoose";
import { loadConfig } from "./config/env.js";
import { connectDB, maskUri } from "./config/db.js";
import { createApp } from "./app.js";

let config;
try {
  config = loadConfig();
} catch (err) {
  console.error("\n" + err.message + "\n");
  process.exit(1);
}

try {
  await connectDB(config.mongoUri);
  console.log(`[db] Connected to MongoDB: ${maskUri(config.mongoUri)} (database "${mongoose.connection.name}")`);
} catch (err) {
  console.error("\n[db] " + err.message + "\n");
  console.error("The API server was NOT started because the database is unavailable.\n");
  process.exit(1);
}

mongoose.connection.on("disconnected", () => console.error("[db] Lost connection to MongoDB. Requests that need the database will fail until it is back."));
mongoose.connection.on("reconnected", () => console.log("[db] Reconnected to MongoDB."));

const app = createApp(config);
const server = app.listen(config.port, () => {
  console.log(`[api] UpSkill API listening on http://localhost:${config.port}  (${config.nodeEnv})`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") console.error(`\n[api] Port ${config.port} is already in use. Stop the other process or change PORT in .env (and the proxy target in vite.config.js).\n`);
  else console.error("[api] Server error:", err);
  process.exit(1);
});

const shutdown = async (signal) => {
  console.log(`\n[api] ${signal} received, shutting down...`);
  server.close();
  await mongoose.disconnect();
  process.exit(0);
};
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
