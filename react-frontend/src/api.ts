import axios from "axios";
import type {
  AlbumListResponse,
  AlbumResponse,
  ApiMessage,
  AuthResponse,
  CreateAlbumInput,
  CreatedAlbum,
  CreatedMusic,
  LoginInput,
  MusicListResponse,
  RegisterInput,
} from "./types";

export const apiUrl = (import.meta.env.VITE_API_URL || "") as
  | string
  | undefined;

if (!apiUrl) {
  throw new Error("VITE_API_URL must be set in the frontend environment.");
}

const api = axios.create({
  baseURL: apiUrl,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  config.withCredentials = true;
  return config;
});

let onUnauthorized: (() => void) | undefined;

export function registerUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

export const authApi = {
  register: async (input: RegisterInput): Promise<AuthResponse> =>
    (await api.post<AuthResponse>("/api/auth/register", input)).data,
  login: async (input: LoginInput): Promise<AuthResponse> =>
    (await api.post<AuthResponse>("/api/auth/login", input)).data,
  logout: async (): Promise<ApiMessage> =>
    (await api.post<ApiMessage>("/api/auth/logout")).data,
};

export const musicApi = {
  list: async (): Promise<MusicListResponse> =>
    (await api.get<MusicListResponse>("/api/music/")).data,
  listAlbums: async (): Promise<AlbumListResponse> =>
    (await api.get<AlbumListResponse>("/api/music/albums")).data,
  album: async (albumId: string): Promise<AlbumResponse> =>
    (
      await api.get<AlbumResponse>(
        `/api/music/albums/${encodeURIComponent(albumId)}`,
      )
    ).data,
  upload: async (formData: FormData): Promise<CreatedMusic> =>
    (await api.post<CreatedMusic>("/api/music/upload", formData)).data,
  createAlbum: async (input: CreateAlbumInput): Promise<CreatedAlbum> =>
    (await api.post<CreatedAlbum>("/api/music/album", input)).data,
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
