import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api, ApiError } from '../../lib/api.js';

// The token lives in sessionStorage so closing the tab signs the user out.
const KEY = 'chitra.admin';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(KEY) || 'null');
    } catch {
      return null;
    }
  });
  const save = (s) => {
    setSession(s);
    if (s) sessionStorage.setItem(KEY, JSON.stringify(s));
    else sessionStorage.removeItem(KEY);
  };
  const login = async (username, password) => {
    const r = await api('/auth/login', { method: 'POST', body: { username, password } });
    save({ token: r.access_token, username: r.username, role: r.role });
  };
  const logout = useCallback(() => save(null), []);
  const call = useCallback(
    async (path, opts = {}) => {
      try {
        return await api(path, { ...opts, token: session?.token });
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) logout();
        throw e;
      }
    },
    [session, logout],
  );
  const can = (role) => {
    const rank = { viewer: 0, editor: 1, admin: 2 };
    return session && rank[session.role] >= rank[role];
  };
  const value = useMemo(() => ({ session, login, logout, call, can }), [session, call, logout]); // eslint-disable-line react-hooks/exhaustive-deps
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
