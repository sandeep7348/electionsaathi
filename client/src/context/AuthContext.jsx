import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, readError } from '../api/client.js';

const Ctx = createContext(null);
// "user" is a signed-in administrator, or null for everyone else. Public pages never wait for this.
// status: "loading" until the server answers, then "ready", or "offline" if it could not be reached.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [status, setStatus] = useState('loading');
  const load = useCallback(async () => {
    try { setUser(await authApi.me()); setStatus('ready'); }
    catch (e) { setUser(null); setStatus(['not_signed_in', 'not_allowed'].includes(readError(e).code) ? 'ready' : 'offline'); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const value = useMemo(() => ({ user, status, setUser, retry: load,
    signIn: async d => { setUser(await authApi.signIn(d)); setStatus('ready'); },
    signOut: async () => { await authApi.signOut(); setUser(null); } }), [user, status, load]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
