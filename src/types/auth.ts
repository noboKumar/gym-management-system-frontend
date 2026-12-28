export type UserRole = "USER" | "MEMBER" | "TRAINER" | "ADMIN";

export interface AuthenticatedUser {
  id: string;
  tenantId?: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  status?: string;
  initials: string;
  title: string;
}

export interface DemoAccountPreset {
  role: UserRole;
  label: string;
  description: string;
  email: string;
  password: string;
  user: AuthenticatedUser;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
  role?: UserRole;
}

export interface RegisterPayload {
  fullName: string;
  email?: string;
  phone?: string;
  password: string;
  tenantSlug?: string;
}
