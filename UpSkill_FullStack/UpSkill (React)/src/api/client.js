import { clearToken, getToken } from "../utils/user.js";

// In development "/api" is proxied to the Express server by Vite (vite.config.js).
// For a separately hosted API set VITE_API_URL (it is a public address, never a secret).
const BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

// Called when the server says the login token is no longer valid
export const UNAUTHORIZED_EVENT = "upskill:unauthorized";

export async function api(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (auth && token) headers.Authorization = "Bearer " + token;

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch (e) {
    throw new ApiError("Cannot reach the UpSkill server. Make sure the backend is running (npm run server) and try again.", 0);
  }

  let data = null;
  try { data = await res.json(); } catch (e) { /* empty or non-JSON body */ }

  if (!res.ok) {
    const message = (data && data.error && data.error.message) || `Request failed (${res.status}).`;
    // an expired/invalid token on a protected call: drop it and let the app return to the login screen
    if (res.status === 401 && auth && token && path !== "/auth/login") {
      clearToken();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw new ApiError(message, res.status, data && data.error && data.error.details);
  }
  return data;
}
