// The signed-up user is stored in localStorage under "user" (same key/format as the original):
//   { name, email, password, interest }

export function getUser() {
  try { return JSON.parse(localStorage.getItem("user") || "null"); } catch (e) { return null; }
}

export function saveUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}
