import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, onUnauthorized, setApiToken } from '../api';
import { can, canSeeTab, type Permission, type TabName } from '../rbac/permissions';
import type { User } from '../types';
import { clearSession, loadSession, saveSession } from './storage';

interface AuthState {
  user: User | null;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  can: (p: Permission) => boolean;
  canSeeTab: (t: TabName) => boolean;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const signOut = useCallback(async () => {
    await api.logout();
    setApiToken(null);
    await clearSession();
    setUser(null);
  }, []);

  useEffect(() => {
    onUnauthorized(() => { void signOut(); });
    (async () => {
      try {
        const token = await loadSession();
        if (token) {
          setApiToken(token);
          // Always re-check the role with the server instead of trusting the stored copy.
          setUser(await api.me());
        }
      } catch {
        setApiToken(null);
        await clearSession();
      } finally {
        setLoading(false);
      }
    })();
  }, [signOut]);

  const signIn = useCallback(async (username: string, password: string) => {
    const { token, user } = await api.login(username, password);
    setApiToken(token);
    await saveSession(token);
    setUser(user);
  }, []);

  const value = useMemo<AuthState>(() => ({
    user,
    loading,
    signIn,
    signOut,
    can: (p) => can(user?.role, p),
    canSeeTab: (t) => canSeeTab(user?.role, t),
  }), [user, loading, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
