import axios, { type InternalAxiosRequestConfig } from "axios";
import type {
  AlbumListResponse,
  AlbumResponse,
  ApiMessage,
  AuthResponse,
  CompleteGoogleSignupInput,
  CreateAlbumInput,
  CreatedAlbum,
  CreatedMusic,
  GoogleAuthResponse,
  GoogleAuthenticatedResponse,
  LoginInput,
  MusicListResponse,
  RegisterInput,
} from "./types";

export const apiUrl = (import.meta.env.VITE_API_URL ?? "") as string;

// Auth endpoints that must NOT trigger an automatic refresh on 401:
// - /login returns 401 on wrong credentials (should surface "Invalid credentials", not refresh).
// - /register, /logout, and /refresh should never recurse into refresh on failure.
// Note: /api/auth/me is intentionally NOT in this list because it requires a valid
// access cookie and SHOULD transparently refresh + retry if the access token expired.
const AUTH_ENDPOINTS_WITHOUT_REFRESH = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/auth/refresh",
  "/api/auth/google",
  "/api/auth/google/complete",
];

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  // Tracks whether an individual request has already been retried after a token refresh,
  // preventing infinite 401 -> refresh -> 401 retry loops.
  _retry?: boolean;
}

const sharedConfig = {
  baseURL: apiUrl,
  withCredentials: true,
  timeout: 60000, // 60 seconds
};

const api = axios.create(sharedConfig);

// Dedicated Axios instance without the 401 response interceptor so calls to
// POST /api/auth/refresh can never recursively trigger another refresh attempt.
const refreshClient = axios.create(sharedConfig);

api.interceptors.request.use((config) => {
  config.withCredentials = true;
  return config;
});

let onUnauthorized: (() => void) | undefined;

// Single-flight promise lock so concurrent 401 responses share one refresh request.
let refreshPromise: Promise<ApiMessage> | null = null;

// Monotonic counter incremented on login/register/logout to ignore stale in-flight
// refresh or /me responses that settle after the user switched accounts or signed out.
let authGeneration = 0;

export function registerUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

export function getAuthGeneration(): number {
  return authGeneration;
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) {
    return false;
  }
  return AUTH_ENDPOINTS_WITHOUT_REFRESH.some((path) => url.includes(path));
}

function shouldClearSession(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false;
  }
  const status = error.response?.status;
  // Clear client auth state only when the backend indicates the refresh session or
  // user is invalid/gone (401/403/404), not on transient 500 or network outages.
  return status === 401 || status === 403 || status === 404;
}

function resetAuthCycle() {
  authGeneration += 1;
  refreshPromise = null;
}

/**
 * Calls POST /api/auth/refresh using a single-flight lock.
 * Because the backend rotates the refresh token in MongoDB on every /refresh call
 * (invalidating the previous token), parallel 401s (e.g. HomePage fetching tracks
 * and albums simultaneously) MUST await the same promise instead of firing multiple
 * /refresh requests that would invalidate each other.
 */
export async function refreshSession(): Promise<ApiMessage> {
  if (!refreshPromise) {
    const startGeneration = authGeneration;
    const activeRefresh = refreshClient
      .post<ApiMessage>("/api/auth/refresh")
      .then((response) => response.data)
      .catch((refreshError: unknown) => {
        // Deduplicate onUnauthorized so multiple callers awaiting the same failed
        // refresh only clear client auth state once, and ignore stale generations.
        if (
          authGeneration === startGeneration &&
          shouldClearSession(refreshError)
        ) {
          onUnauthorized?.();
        }
        throw refreshError;
      })
      .finally(() => {
        // Only clear the lock if a newer login/logout cycle hasn't already replaced it.
        if (refreshPromise === activeRefresh) {
          refreshPromise = null;
        }
      });
    refreshPromise = activeRefresh;
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;

    if (status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }

    // Do not try to refresh tokens when login/register/logout/refresh itself fails.
    if (isAuthEndpoint(originalRequest.url)) {
      return Promise.reject(error);
    }

    // If the request was already retried after a refresh and still got 401, stop
    // immediately so we never enter an infinite retry loop.
    if (originalRequest._retry) {
      onUnauthorized?.();
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    const generationBeforeRefresh = authGeneration;

    // Keep the retry call outside a try/catch around refreshSession() so a 403/404
    // from the retried request isn't mistaken for a refresh failure.
    await refreshSession();

    // If logout/login occurred while refresh was in flight, abort retrying the stale call.
    if (authGeneration !== generationBeforeRefresh) {
      return Promise.reject(error);
    }

    return api(originalRequest);
  },
);

export const authApi = {
  register: async (input: RegisterInput): Promise<AuthResponse> => {
    const response = (await api.post<AuthResponse>("/api/auth/register", input))
      .data;
    // Invalidate any pre-registration refresh state once a fresh session is created.
    resetAuthCycle();
    return response;
  },
  login: async (input: LoginInput): Promise<AuthResponse> => {
    const response = (await api.post<AuthResponse>("/api/auth/login", input))
      .data;
    // Invalidate any pre-login refresh state once a fresh session is created.
    resetAuthCycle();
    return response;
  },
  googleAuth: async (credential: string): Promise<GoogleAuthResponse> => {
    const response = (
      await api.post<GoogleAuthResponse>("/api/auth/google", { credential })
    ).data;
    if (response.status === "AUTHENTICATED") {
      resetAuthCycle();
    }
    return response;
  },
  completeGoogleSignup: async (
    payload: CompleteGoogleSignupInput,
  ): Promise<GoogleAuthenticatedResponse> => {
    const response = (
      await api.post<GoogleAuthenticatedResponse>(
        "/api/auth/google/complete",
        payload,
      )
    ).data;
    resetAuthCycle();
    return response;
  },
  logout: async (): Promise<ApiMessage> => {
    // Advance authGeneration immediately so any in-flight refresh or /me call
    // cannot re-populate or retry after the user initiates logout.
    resetAuthCycle();
    return (await api.post<ApiMessage>("/api/auth/logout")).data;
  },
  // Rotates the refresh cookie and issues a fresh access cookie.
  refresh: async (): Promise<ApiMessage> => refreshSession(),
  // Fetches and validates the currently authenticated user from the server.
  me: async (): Promise<AuthResponse> =>
    (await api.get<AuthResponse>("/api/auth/me")).data,
};

export const musicApi = {
  list: async (page = 1, search = ""): Promise<MusicListResponse> =>
    (
      await api.get<MusicListResponse>("/api/music", {
        params: search ? { page, search } : { page },
      })
    ).data,
  listAlbums: async (page = 1, search = ""): Promise<AlbumListResponse> =>
    (
      await api.get<AlbumListResponse>("/api/music/albums", {
        params: search ? { page, search } : { page },
      })
    ).data,
  album: async (albumId: string): Promise<AlbumResponse> =>
    (
      await api.get<AlbumResponse>(
        `/api/music/albums/${encodeURIComponent(albumId)}`,
      )
    ).data,
  upload: async (formData: FormData): Promise<CreatedMusic> =>
    (await api.post<CreatedMusic>("/api/music/upload", formData)).data,
  deleteMusic: async (musicId: string): Promise<ApiMessage> =>
    (await api.delete<ApiMessage>(`/api/music/${encodeURIComponent(musicId)}`))
      .data,
  createAlbum: async (input: CreateAlbumInput): Promise<CreatedAlbum> =>
    (await api.post<CreatedAlbum>("/api/music/album", input)).data,
  deleteAlbum: async (albumId: string): Promise<ApiMessage> =>
    (
      await api.delete<ApiMessage>(
        `/api/music/album/${encodeURIComponent(albumId)}`,
      )
    ).data,
  removeMusicFromAlbum: async (
    albumId: string,
    musicId: string,
  ): Promise<ApiMessage> =>
    (
      await api.delete<ApiMessage>(
        `/api/music/album/${encodeURIComponent(albumId)}/music/${encodeURIComponent(musicId)}`,
      )
    ).data,
};

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data.message ?? error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
