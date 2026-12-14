import mongoose from "mongoose";

// Hide the user:password part of a connection string before logging it.
export function maskUri(uri) {
  return String(uri).replace(/\/\/([^@/]+)@/, "//***:***@");
}

// Turns low-level driver errors into an explanation a human can act on.
export function explainConnectionError(err, uri) {
  const safe = maskUri(uri);
  const msg = String(err && err.message ? err.message : err);
  if (err?.name === "MongooseServerSelectionError" || /ECONNREFUSED|ENOTFOUND|timed out|Server selection/i.test(msg)) {
    return [
      `Could not connect to MongoDB at ${safe}.`,
      `Reason: ${msg}`,
      "",
      "The MongoDB server does not appear to be running (or is not listening on that address/port).",
      "How to fix it:",
      "  - Windows: open 'Services', start 'MongoDB Server' (or run  net start MongoDB  in an Administrator terminal).",
      "  - macOS (Homebrew): brew services start mongodb-community",
      "  - Linux: sudo systemctl start mongod",
      "  - Check that MongoDB Compass can connect to the same URI:  " + safe,
      "  - If your MongoDB uses a different port or needs a username/password, update MONGODB_URI in .env.",
    ].join("\n");
  }
  if (/Authentication failed|auth/i.test(msg)) {
    return `MongoDB rejected the credentials in MONGODB_URI (${safe}). Check the username/password in .env.\nReason: ${msg}`;
  }
  if (/Invalid scheme|Invalid connection string|must be in the following format/i.test(msg)) {
    return `MONGODB_URI is not a valid MongoDB connection string (${safe}).\nReason: ${msg}`;
  }
  return `MongoDB connection failed (${safe}).\nReason: ${msg}`;
}

export async function connectDB(uri) {
  mongoose.set("strictQuery", true);
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  } catch (err) {
    const e = new Error(explainConnectionError(err, uri));
    e.code = "DB_CONNECTION_FAILED";
    e.cause = err;
    throw e;
  }
  // make sure every unique index (users.email, enrollments user+course, ...) exists before serving requests
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
