import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { PROJECT_ROOT } from "./config/env.js";
import { buildApiRouter } from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp(config) {
  const app = express();
  app.disable("x-powered-by");

  app.use(cors({
    origin(origin, cb) { cb(null, !origin || config.clientOrigins.includes(origin)); },
  }));
  app.use(express.json({ limit: "100kb" }));

  app.use("/api", buildApiRouter(config));
  app.use("/api", notFoundHandler);

  // Production convenience: serve the built React app (npm run build) from the same server.
  const dist = path.join(PROJECT_ROOT, "dist");
  if (config.nodeEnv === "production" && fs.existsSync(path.join(dist, "index.html"))) {
    app.use(express.static(dist));
    app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
  }

  app.use(errorHandler);
  return app;
}
