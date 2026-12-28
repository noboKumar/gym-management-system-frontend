import { apiClient, ApiError } from "@/lib/api-client";
import { APP_CONFIG } from "@/lib/constants";
import type {
  AuthenticatedUser,
  LoginCredentials,
  RegisterPayload,
  UserRole,
} from "@/types/auth";

interface BackendAuthUserDto {
  id: string;
  tenantId: string;
  email: string | null;
  phone: string | null;
  fullName: string;
  role: string;
  status: string;
  lastLoginAt: string | null;
}

interface BackendAuthResponse {
  user: BackendAuthUserDto;
  expiresAt: string;
}

interface BackendMeResponse {
  user: BackendAuthUserDto;
  member?: {
    id: string;
    memberCode: string;
    status: string;
  } | null;
  trainer?: {
    id: string;
    fullName: string;
    specialization?: string | null;
  } | null;
}

const ROLE_TITLES: Record<UserRole, string> = {
  USER: "Prospective Member",
  MEMBER: "Club Member",
  TRAINER: "Certified Coach",
  ADMIN: "Gym Admin",
};

function computeInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeRole(role: string): UserRole {
  if (role === "USER" || role === "MEMBER" || role === "TRAINER" || role === "ADMIN") {
    return role;
  }
  return "USER";
}

function mapBackendUser(
  dto: BackendAuthUserDto,
  extra?: { memberCode?: string; trainerSpec?: string | null }
): AuthenticatedUser {
  const role = normalizeRole(dto.role);
  let title = ROLE_TITLES[role];
  if (role === "MEMBER" && extra?.memberCode) {
    title = `${extra.memberCode}${dto.phone ? ` · ${dto.phone}` : ""}`;
  } else if (role === "TRAINER" && extra?.trainerSpec) {
    title = extra.trainerSpec;
  } else if (dto.phone) {
    title = `${ROLE_TITLES[role]} · ${dto.phone}`;
  }

  return {
    id: dto.id,
    tenantId: dto.tenantId,
    name: dto.fullName,
    email: dto.email ?? dto.phone ?? "",
    phone: dto.phone,
    role,
    status: dto.status,
    initials: computeInitials(dto.fullName),
    title,
  };
}

export async function loginWithBackend(
  credentials: LoginCredentials
): Promise<AuthenticatedUser> {
  if (!credentials.email.trim() || !credentials.password) {
    throw new Error("Email or mobile number and password are required.");
  }

  const res = await apiClient.post<BackendAuthResponse>("/auth/login", {
    identifier: credentials.email.trim(),
    password: credentials.password,
    tenantSlug: APP_CONFIG.tenantSlug,
  });

  return mapBackendUser(res.user);
}

export async function registerWithBackend(
  payload: RegisterPayload
): Promise<AuthenticatedUser> {
  const res = await apiClient.post<BackendAuthResponse>("/auth/register", {
    ...payload,
    tenantSlug: payload.tenantSlug ?? APP_CONFIG.tenantSlug,
  });
  return mapBackendUser(res.user);
}

export async function fetchCurrentUser(): Promise<AuthenticatedUser | null> {
  try {
    const res = await apiClient.get<BackendMeResponse>("/auth/me");
    return mapBackendUser(res.user, {
      memberCode: res.member?.memberCode,
      trainerSpec: res.trainer?.specialization,
    });
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      return null;
    }
    throw err;
  }
}

export async function logoutBackendSession(): Promise<void> {
  try {
    await apiClient.post<{ loggedOut: boolean }>("/auth/logout");
  } catch (err) {
    // If session is already expired/invalid, ignore 401 on logout
    if (err instanceof ApiError && err.status === 401) {
      return;
    }
    throw err;
  }
}
