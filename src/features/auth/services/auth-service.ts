import { loginWithDemoRole, logoutDemoSession } from "@/lib/auth/auth-client";
import type { AuthenticatedUser, LoginCredentials } from "@/types/auth";

export const authService = {
  login: (credentials: LoginCredentials): Promise<AuthenticatedUser> =>
    loginWithDemoRole(credentials),

  logout: (): Promise<void> => logoutDemoSession(),
};
