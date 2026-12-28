import type { AuthenticatedUser, LoginCredentials } from "@/types/auth";
import { DEMO_ACCOUNTS } from "./auth-config";

/**
 * Demo authentication client.
 * Simulates a short network delay and returns a role-scoped demo user.
 * Replace with real Express API calls (`apiClient.post("/auth/login", ...)`) later.
 */
export async function loginWithDemoRole(
  credentials: LoginCredentials
): Promise<AuthenticatedUser> {
  await new Promise((resolve) => setTimeout(resolve, 450));

  const preset = DEMO_ACCOUNTS[credentials.role];
  if (!credentials.email.trim() || !credentials.password.trim()) {
    throw new Error("Email and password are required.");
  }

  return {
    ...preset.user,
    email: credentials.email.trim(),
  };
}

export async function logoutDemoSession(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 150));
}
