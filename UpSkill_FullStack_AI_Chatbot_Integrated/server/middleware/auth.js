import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import { unauthorized } from "../utils/httpError.js";
import { asyncHandler } from "../utils/httpError.js";

export function signToken(userId, config) {
  return jwt.sign(
    { sub: String(userId) },
    config.jwtSecret,
    {
      algorithm: "HS256",
      expiresIn: config.jwtExpiresIn
    }
  );
}

// Verifies the "Authorization: Bearer <token>" header and attaches the user to req.user.
// The user is identified ONLY from the verified token, never from ids sent by the browser.
export function requireAuth(config) {
  return asyncHandler(async (req, _res, next) => {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");
    if (scheme !== "Bearer" || !token) throw unauthorized("Please log in to continue.");

    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
    } catch (err) {
      throw unauthorized(err.name === "TokenExpiredError" ? "Your session has expired. Please log in again." : "Invalid login token. Please log in again.");
    }
    if (!mongoose.isValidObjectId(payload.sub)) throw unauthorized("Invalid login token. Please log in again.");

    const user = await User.findById(payload.sub);
    if (!user) throw unauthorized("This account no longer exists. Please sign up again.");
    req.user = user;
    next();
  });
}
