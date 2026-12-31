"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  clearAuthTokens,
  getStoredRefreshToken,
  IS_BACKEND_CONFIGURED,
  refreshAccessToken,
  setAuthTokens,
  setOnSessionExpired,
} from "@/lib/apiClient";
import { authService } from "@/services/authService";
import type { AuthResponseDto, MeDto, SessionDto } from "@/types/api";

interface AuthContextValue {
  user: MeDto | null;
  sessions: SessionDto[];
  isAuthenticated: boolean;
  isRestoring: boolean;
  isBackendConfigured: boolean;
  sessionId: string | null;
  completeAuth: (auth: AuthResponseDto) => Promise<void>;
  refreshProfile: () => Promise<void>;
  loadSessions: () => Promise<void>;
  revokeSession: (id: string) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MeDto | null>(null);
  const [sessions, setSessions] = useState<SessionDto[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState<boolean>(true);

  const clearLocalSession = useCallback(() => {
    clearAuthTokens();
    setUser(null);
    setSessions([]);
    setSessionId(null);
  }, []);

  useEffect(() => {
    setOnSessionExpired(clearLocalSession);
    return () => setOnSessionExpired(null);
  }, [clearLocalSession]);

  const refreshProfile = useCallback(async () => {
    if (!IS_BACKEND_CONFIGURED) return;
    const me = await authService.getMe();
    setUser(me);
  }, []);

  const loadSessions = useCallback(async () => {
    if (!IS_BACKEND_CONFIGURED) return;
    try {
      const list = await authService.getSessions();
      setSessions(list || []);
    } catch {
      setSessions([]);
    }
  }, []);

  const completeAuth = useCallback(
    async (auth: AuthResponseDto) => {
      setAuthTokens(auth.accessToken, auth.refreshToken);
      setSessionId(auth.sessionId);
      await refreshProfile();
      await loadSessions();
    },
    [refreshProfile, loadSessions]
  );

  // Silently restore active session via refresh token in sessionStorage on mount
  useEffect(() => {
    let active = true;
    async function restore() {
      if (!IS_BACKEND_CONFIGURED || !getStoredRefreshToken()) {
        if (active) setIsRestoring(false);
        return;
      }

      try {
        const refreshed = await refreshAccessToken();
        if (refreshed?.accessToken && active) {
          setSessionId(refreshed.sessionId);
          const me = await authService.getMe();
          if (active) setUser(me);
        } else if (active) {
          clearLocalSession();
        }
      } catch {
        if (active) clearLocalSession();
      } finally {
        if (active) setIsRestoring(false);
      }
    }

    restore();
    return () => {
      active = false;
    };
  }, [clearLocalSession]);

  const revokeSession = useCallback(
    async (id: string) => {
      await authService.revokeSession(id);
      if (id === sessionId) {
        clearLocalSession();
      } else {
        await loadSessions();
      }
    },
    [sessionId, clearLocalSession, loadSessions]
  );

  const logout = useCallback(async () => {
    try {
      if (IS_BACKEND_CONFIGURED) {
        await authService.logout();
      }
    } catch {
      // Clear local session regardless of network outcome
    } finally {
      clearLocalSession();
    }
  }, [clearLocalSession]);

  const logoutAll = useCallback(async () => {
    await authService.logoutAll();
    await loadSessions();
  }, [loadSessions]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      sessions,
      isAuthenticated: Boolean(user),
      isRestoring,
      isBackendConfigured: IS_BACKEND_CONFIGURED,
      sessionId,
      completeAuth,
      refreshProfile,
      loadSessions,
      revokeSession,
      logout,
      logoutAll,
    }),
    [
      user,
      sessions,
      isRestoring,
      sessionId,
      completeAuth,
      refreshProfile,
      loadSessions,
      revokeSession,
      logout,
      logoutAll,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
