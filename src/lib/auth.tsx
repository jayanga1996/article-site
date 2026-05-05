'use client';

import React from 'react';
import { apiJson, apiRequest } from '@/lib/api';

type Tokens = {
  access: string;
  refresh: string;
};

export type AuthUser = {
  id: number;
  username: string;
  email: string;
  role: 'ADMIN' | 'USER';
};

type AuthState = {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
  setSession: (tokens: Tokens) => Promise<void>;
};

const AuthContext = React.createContext<AuthState | null>(null);

const LS_ACCESS = 'da_access';
const LS_REFRESH = 'da_refresh';

function readTokens(): Tokens | null {
  if (typeof window === 'undefined') return null;
  const access = localStorage.getItem(LS_ACCESS);
  const refresh = localStorage.getItem(LS_REFRESH);
  if (!access || !refresh) return null;
  return { access, refresh };
}

function writeTokens(tokens: Tokens) {
  localStorage.setItem(LS_ACCESS, tokens.access);
  localStorage.setItem(LS_REFRESH, tokens.refresh);
}

function clearTokens() {
  localStorage.removeItem(LS_ACCESS);
  localStorage.removeItem(LS_REFRESH);
}

export function setAuthTokens(tokens: Tokens) {
  writeTokens(tokens);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const fetchMe = React.useCallback(async (token: string) => {
    const me = await apiRequest<AuthUser>('/api/auth/me/', { accessToken: token });
    setUser(me);
  }, []);

  React.useEffect(() => {
    const tokens = readTokens();
    if (!tokens) {
      setIsLoading(false);
      return;
    }
    setAccessToken(tokens.access);
    fetchMe(tokens.access)
      .catch(() => {
        clearTokens();
        setUser(null);
        setAccessToken(null);
      })
      .finally(() => setIsLoading(false));
  }, [fetchMe]);

  const login = React.useCallback(
    async (username: string, password: string) => {
      const tokens = await apiJson<Tokens>('/api/auth/token/', { username, password });
      writeTokens(tokens);
      setAccessToken(tokens.access);
      await fetchMe(tokens.access);
    },
    [fetchMe]
  );

  const setSession = React.useCallback(
    async (tokens: Tokens) => {
      writeTokens(tokens);
      setAccessToken(tokens.access);
      await fetchMe(tokens.access);
    },
    [fetchMe]
  );

  const register = React.useCallback(async (username: string, email: string, password: string) => {
    await apiJson('/api/auth/register/', { username, email, password });
  }, []);

  const logout = React.useCallback(() => {
    clearTokens();
    setUser(null);
    setAccessToken(null);
  }, []);

  const value: AuthState = {
    user,
    accessToken,
    isLoading,
    login,
    register,
    logout,
    isAdmin: user?.role === 'ADMIN',
    setSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

