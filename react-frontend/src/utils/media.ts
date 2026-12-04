import { apiUrl } from "../api";

export function resolveMediaUrl(uri: string): string {
  if (!apiUrl) {
    throw new Error("VITE_API_URL must be set in the frontend environment.");
  }
  return new URL(uri, `${apiUrl.replace(/\/+$/, "")}/`).toString();
}
