"use client";

import * as React from "react";
import { authService } from "@/features/auth/services/auth-service";
import { DEMO_ACCOUNTS } from "@/lib/auth/auth-config";
import type { AuthenticatedUser, LoginCredentials, UserRole } from "@/types/auth";

interface AuthContextValue {
  user: AuthenticatedUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthenticatedUser>;
  logout: () => Promise<void>;
  getEffectiveUserForRole: (role: UserRole) => AuthenticatedUser;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

/**
 * In-memory demo authentication provider.
 * Does not persist credentials or treat client state as real security.
 * Backend session cookies & middleware will replace this in production.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const login = React.useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const authenticated = await authService.login(credentials);
      setUser(authenticated);
      return authenticated;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = React.useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getEffectiveUserForRole = React.useCallback(
    (role: UserRole): AuthenticatedUser => {
      if (user && user.role === role) {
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
      login,
      logout,
      getEffectiveUserForRole,
    }),
    [user, isLoading, login, logout, getEffectiveUserForRole]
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
