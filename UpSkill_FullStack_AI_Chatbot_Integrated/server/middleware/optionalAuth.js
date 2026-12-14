import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import { unauthorized, asyncHandler } from "../utils/httpError.js";

// Public requests remain anonymous; if a token is supplied it must be valid.
export function optionalAuth(config) {
  return asyncHandler(async (req, _res, next) => {
    const header = req.headers.authorization || "";
    if (!header) return next();
    const [scheme, token] = header.split(" ");
    if (scheme !== "Bearer" || !token) throw unauthorized("Invalid login token. Please log in again.");
    let payload;
    try { payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] }); }
    catch (err) { throw unauthorized(err.name === "TokenExpiredError" ? "Your session has expired. Please log in again." : "Invalid login token. Please log in again."); }
    if (!mongoose.isValidObjectId(payload.sub)) throw unauthorized("Invalid login token. Please log in again.");
    const user = await User.findById(payload.sub);
    if (!user) throw unauthorized("This account no longer exists. Please sign up again.");
    req.user = user;
    next();
  });
}
