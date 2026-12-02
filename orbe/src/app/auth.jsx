import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api.js';
import { STATIC_PREVIEW } from '../lib/router.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, loading: true, mfaPending: false });
  const refresh = useCallback(async () => {
    if (STATIC_PREVIEW) {
      setState({ user: null, loading: false, mfaPending: false });
      return null;
    }
    try {
      const r = await api.get('/auth/me');
      setState({ user: r.user, loading: false, mfaPending: r.mfaPending });
      return r.user;
    } catch {
      setState({ user: null, loading: false, mfaPending: false });
      return null;
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  const logout = useCallback(async () => {
    await api.post('/auth/logout').catch(() => {});
    setState({ user: null, loading: false, mfaPending: false });
  }, []);
  return <AuthContext.Provider value={{ ...state, refresh, logout, setUser: (user) => setState((s) => ({ ...s, user })) }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
