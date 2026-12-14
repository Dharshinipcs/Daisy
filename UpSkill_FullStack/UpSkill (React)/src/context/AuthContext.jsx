import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { UNAUTHORIZED_EVENT } from "../api/client.js";
import { fetchMe, loginUser } from "../api/upskill.js";
import { clearLegacyUserData, clearToken, getToken, saveToken } from "../utils/user.js";

const AuthContext = createContext(null);

// status: "loading" (checking a saved token) | "authed" | "anon" | "error" (server unreachable)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(getToken() ? "loading" : "anon");
  const [error, setError] = useState(null);

  const loadUser = useCallback(async () => {
    if (!getToken()) { setUser(null); setStatus("anon"); return; }
    setStatus("loading");
    try {
      setUser(await fetchMe());
      setError(null);
      setStatus("authed");
    } catch (e) {
      if (e.status === 401) { clearToken(); setUser(null); setStatus("anon"); }
      else { setError(e.message); setStatus("error"); }
    }
  }, []);

  useEffect(() => { clearLegacyUserData(); loadUser(); }, [loadUser]);

  // any protected API call that comes back 401 logs the user out
  useEffect(() => {
    const onUnauthorized = () => { setUser(null); setStatus("anon"); };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const { token, user: u } = await loginUser(email, password);
    saveToken(token);
    setUser(u);
    setError(null);
    setStatus("authed");
    return u;
  }, []);

  const logout = useCallback(() => { clearToken(); setUser(null); setStatus("anon"); }, []);

  const value = useMemo(() => ({ user, status, error, login, logout, reload: loadUser }), [user, status, error, login, logout, loadUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
