"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authService } from "@/features/auth/services/auth-service";
import { DEMO_ACCOUNTS } from "@/lib/auth/auth-config";
import type {
  AuthenticatedUser,
  LoginCredentials,
  RegisterPayload,
  UserRole,
} from "@/types/auth";

interface AuthContextValue {
  user: AuthenticatedUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthenticatedUser>;
  register: (payload: RegisterPayload) => Promise<AuthenticatedUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthenticatedUser | null>;
  getEffectiveUserForRole: (role: UserRole) => AuthenticatedUser;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

/**
 * Session-backed authentication provider using HttpOnly cookies via Express `/api/v1/auth/*`.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = React.useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isInitialized, setIsInitialized] = React.useState(false);

  const refreshUser = React.useCallback(async () => {
    try {
      const me = await authService.getMe();
      setUser(me);
      return me;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsInitialized(true);
    }
  }, []);

  React.useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = React.useCallback(
    async (credentials: LoginCredentials) => {
      setIsLoading(true);
      try {
        await authService.login(credentials);
        const me = await authService.getMe();
        if (!me) {
          throw new Error("Session established, but failed to load user profile.");
        }
        setUser(me);
        setIsInitialized(true);
        queryClient.clear();
        return me;
      } finally {
        setIsLoading(false);
      }
    },
    [queryClient]
  );

  const register = React.useCallback(
    async (payload: RegisterPayload) => {
      setIsLoading(true);
      try {
        const registered = await authService.register(payload);
        setUser(registered);
        setIsInitialized(true);
        queryClient.clear();
        return registered;
      } finally {
        setIsLoading(false);
      }
    },
    [queryClient]
  );

  const logout = React.useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
      queryClient.clear();
    } finally {
      setIsLoading(false);
    }
  }, [queryClient]);

  const getEffectiveUserForRole = React.useCallback(
    (role: UserRole): AuthenticatedUser => {
      if (user && user.role === role) {
        return user;
      }
      if (user) {
        return user;
      }
      return DEMO_ACCOUNTS[role].user;
    },
    [user]
  );

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      isInitialized,
      login,
      register,
      logout,
      refreshUser,
      getEffectiveUserForRole,
    }),
    [user, isLoading, isInitialized, login, register, logout, refreshUser, getEffectiveUserForRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
