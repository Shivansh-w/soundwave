import { create } from "zustand";
import type { Music } from "../types";

export interface PlayerState {
  track: Music | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playTrack: (track: Music) => void;
  setPlaying: (isPlaying: boolean) => void;
  setProgress: (currentTime: number, duration: number) => void;
  seek: (currentTime: number) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  track: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  playTrack: (track) =>
    set({ track, isPlaying: true, currentTime: 0, duration: 0 }),
  setPlaying: (isPlaying) => set({ isPlaying }),
  setProgress: (currentTime, duration) => set({ currentTime, duration }),
  seek: (currentTime) => set({ currentTime }),
}));
