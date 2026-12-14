import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Load <project root>/.env no matter which folder the command is run from.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
dotenv.config({ path: path.join(root, ".env") });

export const PROJECT_ROOT = root;

const PLACEHOLDER_SECRET = "replace-with-a-long-random-string-at-least-32-characters";

export function loadConfig(env = process.env) {
  const errors = [];

  const mongoUri = (env.MONGODB_URI || "").trim();
  if (!mongoUri) errors.push("MONGODB_URI is missing. Add it to .env (see .env.example).");

  const jwtSecret = (env.JWT_SECRET || "").trim();
  if (!jwtSecret) errors.push("JWT_SECRET is missing. Add it to .env (see .env.example).");
  else if (jwtSecret === PLACEHOLDER_SECRET) errors.push("JWT_SECRET is still the placeholder from .env.example. Generate a real random secret.");
  else if (jwtSecret.length < 32) errors.push("JWT_SECRET must be at least 32 characters long.");

  if (errors.length) {
    const err = new Error("Invalid server configuration:\n  - " + errors.join("\n  - "));
    err.code = "INVALID_CONFIG";
    throw err;
  }

  return {
    nodeEnv: env.NODE_ENV || "development",
    port: Number(env.PORT) || 5001,
    mongoUri,
    jwtSecret,
    jwtExpiresIn: env.JWT_EXPIRES_IN || "7d",
    clientOrigins: (env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((s) => s.trim()).filter(Boolean),
    geminiApiKey: (env.GEMINI_API_KEY || "").trim() === "PASTE_YOUR_GEMINI_API_KEY_HERE" ? "" : (env.GEMINI_API_KEY || "").trim(),
    geminiModel: (env.GEMINI_MODEL || "gemini-3.5-flash-lite").trim(),
  };
}
