// Login token handling. The signed-in USER now lives in the database and is loaded from the
// API (see src/context/AuthContext.jsx). The browser only keeps the login token (a signed JWT)
// so the session survives a refresh. Passwords are never stored in the browser.

const TOKEN_KEY = "upskill_token";

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return null; }
}

export function saveToken(token) {
  try { localStorage.setItem(TOKEN_KEY, token); } catch (e) { /* storage blocked: session lasts until reload */ }
}

export function clearToken() {
  try { localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ }
}

// The previous (localStorage-only) version stored the whole account, INCLUDING THE PLAIN-TEXT
// PASSWORD, under the key "user". Remove it so no password stays in the browser.
export function clearLegacyUserData() {
  try { localStorage.removeItem("user"); } catch (e) { /* ignore */ }
}
