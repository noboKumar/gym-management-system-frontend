import {
  fetchCurrentUser,
  loginWithBackend,
  logoutBackendSession,
  registerWithBackend,
} from "@/lib/auth/auth-client";
import type {
  AuthenticatedUser,
  LoginCredentials,
  RegisterPayload,
} from "@/types/auth";

export const authService = {
  login: (credentials: LoginCredentials): Promise<AuthenticatedUser> =>
    loginWithBackend(credentials),

  register: (payload: RegisterPayload): Promise<AuthenticatedUser> =>
    registerWithBackend(payload),

  getMe: (): Promise<AuthenticatedUser | null> => fetchCurrentUser(),

  logout: (): Promise<void> => logoutBackendSession(),
};
