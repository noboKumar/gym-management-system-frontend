import { APP_CONFIG } from "./constants";

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  requestId?: string;
  [key: string]: unknown;
}

export interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
  meta?: ApiMeta;
}

export interface ApiErrorEnvelope {
  success: false;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
  message?: string;
  code?: string;
  details?: unknown;
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  params?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  tenantId?: string;
}

function getNormalizedBaseUrl(): string {
  const raw = APP_CONFIG.apiUrl.replace(/\/+$/, "");
  if (raw.endsWith("/api/v1")) {
    return raw;
  }
  return `${raw}/api/v1`;
}

function buildUrl(
  endpoint: string,
  params?: ApiRequestOptions["params"]
): string {
  const base = getNormalizedBaseUrl();
  const cleanEndpoint = endpoint.startsWith("/api/v1/")
    ? endpoint.slice("/api/v1".length)
    : endpoint;
  const path = cleanEndpoint.startsWith("/") ? cleanEndpoint : `/${cleanEndpoint}`;
  const url = new URL(`${base}${path}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function rawRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<{ data: T; meta?: ApiMeta }> {
  const { params, body, headers, tenantId, ...init } = options;

  const requestHeaders = new Headers(headers);
  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (tenantId) {
    requestHeaders.set("X-Tenant-ID", tenantId);
  }

  const response = await fetch(buildUrl(endpoint, params), {
    ...init,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "include",
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    let errorCode: string | undefined;
    let details: unknown;

    try {
      const payload = (await response.json()) as ApiErrorEnvelope;
      if (payload.error) {
        if (payload.error.message) errorMessage = payload.error.message;
        errorCode = payload.error.code;
        details = payload.error.details;
      } else {
        if (payload.message) errorMessage = payload.message;
        errorCode = payload.code;
        details = payload.details;
      }
    } catch {
      // Non-JSON error response; keep status-based message.
    }

    throw new ApiError(errorMessage, response.status, errorCode, details);
  }

  if (response.status === 204) {
    return { data: undefined as T };
  }

  const json = (await response.json()) as ApiSuccessEnvelope<T> | T;
  if (
    json !== null &&
    typeof json === "object" &&
    "success" in json &&
    json.success === true &&
    "data" in json
  ) {
    return {
      data: json.data,
      meta: json.meta,
    };
  }

  return { data: json as T };
}

async function request<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const result = await rawRequest<T>(endpoint, options);
  return result.data;
}

export const apiClient = {
  get: <T>(endpoint: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    request<T>(endpoint, { ...options, method: "GET" }),

  getWithMeta: <T>(
    endpoint: string,
    options?: Omit<ApiRequestOptions, "method" | "body">
  ) => rawRequest<T>(endpoint, { ...options, method: "GET" }),

  post: <T>(endpoint: string, body?: unknown, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    request<T>(endpoint, { ...options, method: "POST", body }),

  put: <T>(endpoint: string, body?: unknown, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    request<T>(endpoint, { ...options, method: "PUT", body }),

  patch: <T>(endpoint: string, body?: unknown, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    request<T>(endpoint, { ...options, method: "PATCH", body }),

  delete: <T>(endpoint: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    request<T>(endpoint, { ...options, method: "DELETE" }),
};
