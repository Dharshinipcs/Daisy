import { badRequest } from "./httpError.js";

// Small, dependency-free validators. They always check `typeof` so that objects such as
// { "$ne": null } sent by an attacker can never reach a MongoDB query (NoSQL injection).

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID_RE = /^[A-Za-z0-9_-]{1,60}$/;

export function requireObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw badRequest("Request body must be a JSON object.");
  return body;
}

export function str(value, field, { min = 1, max = 200, trim = true, optional = false } = {}) {
  if (value === undefined || value === null || value === "") {
    if (optional) return "";
    throw badRequest(`${field} is required.`);
  }
  if (typeof value !== "string") throw badRequest(`${field} must be a string.`);
  const v = trim ? value.trim() : value;
  if (v.length < min) throw badRequest(min <= 1 ? `${field} is required.` : `${field} must be at least ${min} characters.`);
  if (v.length > max) throw badRequest(`${field} must be at most ${max} characters.`);
  return v;
}

export function email(value) {
  const v = str(value, "Email", { max: 254 }).toLowerCase();
  if (!EMAIL_RE.test(v)) throw badRequest("Please enter a valid email address.");
  return v;
}

export function password(value) {
  // bcrypt only uses the first 72 bytes, so longer passwords are rejected instead of silently truncated
  const v = str(value, "Password", { min: 6, max: 72, trim: false });
  if (!v.trim()) throw badRequest("Password must not be blank.");
  return v;
}

export function id(value, field = "id") {
  if (typeof value !== "string" || !ID_RE.test(value)) throw badRequest(`Invalid ${field}.`);
  return value;
}

export function int(value, field, { min = 0, max = 1000 } = {}) {
  if (!Number.isInteger(value) || value < min || value > max) throw badRequest(`${field} must be an integer between ${min} and ${max}.`);
  return value;
}
