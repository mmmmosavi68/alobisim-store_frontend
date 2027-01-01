import type { ApiResult, AuthResponseDto } from "@/types/api";

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5159").trim().replace(/\/+$/, "");

export const API_BASE_URL = RAW_BASE;
export const IS_BACKEND_CONFIGURED = Boolean(RAW_BASE);

const REFRESH_TOKEN_SESSION_KEY = "alobisim_rt_session";

let inMemoryAccessToken: string | null = null;
let refreshPromise: Promise<AuthResponseDto | null> | null = null;
let onSessionExpiredCallback: (() => void) | null = null;

export class ApiError extends Error {
  status: number;
  statusCode?: number;
  errorCode?: string | null;
  isNetworkError: boolean;
  isBackendUnconfigured: boolean;

  constructor(
    message: string,
    opts?: {
      status?: number;
      statusCode?: number;
      errorCode?: string | null;
      isNetworkError?: boolean;
      isBackendUnconfigured?: boolean;
    }
  ) {
    super(message);
    this.name = "ApiError";
    this.status = opts?.status ?? 0;
    this.statusCode = opts?.statusCode;
    this.errorCode = opts?.errorCode ?? null;
    this.isNetworkError = Boolean(opts?.isNetworkError);
    this.isBackendUnconfigured = Boolean(opts?.isBackendUnconfigured);
  }
}

export function setOnSessionExpired(cb: (() => void) | null) {
  onSessionExpiredCallback = cb;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return sessionStorage.getItem(REFRESH_TOKEN_SESSION_KEY);
  } catch {
    return null;
  }
}

export function setAuthTokens(accessToken: string | null, refreshToken: string | null) {
  inMemoryAccessToken = accessToken;
  if (typeof window === "undefined") return;
  try {
    if (refreshToken) {
      sessionStorage.setItem(REFRESH_TOKEN_SESSION_KEY, refreshToken);
    } else {
      sessionStorage.removeItem(REFRESH_TOKEN_SESSION_KEY);
    }
  } catch {
    // ignore storage restriction
  }
}

export function clearAuthTokens() {
  inMemoryAccessToken = null;
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(REFRESH_TOKEN_SESSION_KEY);
  } catch {
    // ignore
  }
}

function buildUrl(path: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
}

async function parseApiResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  let json: ApiResult<T> | null = null;
  if (text) {
    try {
      json = JSON.parse(text) as ApiResult<T>;
    } catch {
      throw new ApiError(`Invalid server response (${res.status})`, {
        status: res.status,
      });
    }
  }

  if (!res.ok || (json && json.isSuccess === false)) {
    throw new ApiError(json?.message || `HTTP ${res.status}`, {
      status: res.status,
      statusCode: json?.statusCode,
      errorCode: json?.errorCode,
    });
  }

  if (json && "data" in json) {
    return json.data as T;
  }

  return json as unknown as T;
}

export async function refreshAccessToken(): Promise<AuthResponseDto | null> {
  if (!IS_BACKEND_CONFIGURED) return null;
  const rt = getStoredRefreshToken();
  if (!rt) return null;

  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const res = await fetch(buildUrl("/api/v1/Auth/refresh"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: rt }),
      });

      if (!res.ok) {
        clearAuthTokens();
        onSessionExpiredCallback?.();
        return null;
      }

      const data = await parseApiResponse<AuthResponseDto>(res);
      if (data?.accessToken && data?.refreshToken) {
        setAuthTokens(data.accessToken, data.refreshToken);
        return data;
      }
      clearAuthTokens();
      onSessionExpiredCallback?.();
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
  skipAuthRetry?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!IS_BACKEND_CONFIGURED) {
    throw new ApiError("Backend API base URL (VITE_API_BASE_URL) is not configured.", {
      isBackendUnconfigured: true,
    });
  }

  const { auth = false, skipAuthRetry = false, headers, ...rest } = options;

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has("Content-Type") && rest.body && !(rest.body instanceof FormData)) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (auth && inMemoryAccessToken) {
    requestHeaders.set("Authorization", `Bearer ${inMemoryAccessToken}`);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      ...rest,
      headers: requestHeaders,
    });
  } catch (err) {
    throw new ApiError(
      err instanceof Error ? err.message : "Network error connecting to AloBisim API",
      { isNetworkError: true }
    );
  }

  if (response.status === 401 && auth && !skipAuthRetry) {
    const refreshed = await refreshAccessToken();
    if (refreshed?.accessToken) {
      requestHeaders.set("Authorization", `Bearer ${refreshed.accessToken}`);
      try {
        response = await fetch(buildUrl(path), {
          ...rest,
          headers: requestHeaders,
        });
      } catch (err) {
        throw new ApiError(
          err instanceof Error ? err.message : "Network error connecting to AloBisim API",
          { isNetworkError: true }
        );
      }
    }
  }

  return parseApiResponse<T>(response);
}
