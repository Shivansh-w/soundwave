import { create } from "zustand";
import type { Music } from "../types";

export interface PlayerState {
  track: Music | null;
  albumId: string | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playTrack: (track: Music, albumId?: string | null) => void;
  setPlaying: (isPlaying: boolean) => void;
  setProgress: (currentTime: number, duration: number) => void;
  seek: (currentTime: number) => void;
  clearTrack: () => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  track: null,
  albumId: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  playTrack: (track, albumId = null) =>
    set({ track, albumId, isPlaying: true, currentTime: 0, duration: 0 }),
  setPlaying: (isPlaying) => set({ isPlaying }),
  setProgress: (currentTime, duration) => set({ currentTime, duration }),
  seek: (currentTime) => set({ currentTime }),
  clearTrack: () =>
    set({
      track: null,
      albumId: null,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
    }),
}));
