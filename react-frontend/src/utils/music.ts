import type { ArtistSummary } from "../types";

export function getArtistName(artist: ArtistSummary | string | null | undefined): string {
  if (typeof artist === "string") {
    return "Unknown artist";
  }
  return artist?.username?.trim() || "Unknown artist";
}

export function getArtistId(artist: ArtistSummary | string | null | undefined): string {
  if (typeof artist === "string") {
    return artist;
  }
  return artist?.id ?? "";
}
