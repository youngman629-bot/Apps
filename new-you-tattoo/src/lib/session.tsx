import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from './api';
import { supabase } from './supabase';
import type { Profile } from './types';
type Session = { ready: boolean; me: Profile | null; email: string; staff: boolean; refresh: () => Promise<void> };
const Ctx = createContext<Session>({ ready: false, me: null, email: '', staff: false, refresh: async () => {} });
export const useSession = () => useContext(Ctx);
export function SessionProvider({ children }: { children: ReactNode }) {
  const [s, set] = useState({ ready: false, me: null as Profile | null, email: '', staff: false });
  const refresh = useCallback(async () => {
    try {
      const r = await api.currentProfile();
      set({ ready: true, me: r?.profile ?? null, email: r?.email ?? '', staff: r?.staff ?? false });
    } catch { set((x) => ({ ...x, ready: true })); } // offline: the guide still works
  }, []);
  useEffect(() => {
    void Promise.resolve().then(refresh);
    const sub = supabase?.auth.onAuthStateChange((e) => { if (e === 'SIGNED_OUT') set({ ready: true, me: null, email: '', staff: false }); });
    return () => sub?.data.subscription.unsubscribe();
  }, [refresh]);
  const value = useMemo(() => ({ ...s, refresh }), [s, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
