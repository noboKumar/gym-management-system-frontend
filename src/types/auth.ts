export type UserRole = "USER" | "MEMBER" | "TRAINER" | "ADMIN";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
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
  role: UserRole;
}
