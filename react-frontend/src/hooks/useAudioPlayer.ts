import { useEffect, type RefObject, type SyntheticEvent } from "react";
import { resolveMediaUrl } from "../utils/media";
import { usePlayerStore } from "../stores/playerStore";

export function useAudioPlayer(audioRef: RefObject<HTMLAudioElement | null>) {
  const {
    track,
    isPlaying,
    currentTime,
    duration,
    setPlaying,
    setProgress,
    seek,
  } = usePlayerStore();

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (!track) {
      if (!audio.paused) {
        audio.pause();
      }
      return;
    }

    if (isPlaying) {
      void audio.play().catch(() => setPlaying(false));
    } else if (!audio.paused) {
      audio.pause();
    }
  }, [audioRef, isPlaying, setPlaying, track]);

  const syncProgress = (event: SyntheticEvent<HTMLAudioElement>) => {
    const { currentTime: time, duration: total } = event.currentTarget;
    setProgress(time, Number.isFinite(total) ? total : 0);
  };

  const togglePlay = () => {
    if (!track) return;
    setPlaying(!isPlaying);
  };

  const seekTo = (nextTime: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
    seek(nextTime);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return {
    track,
    isPlaying,
    currentTime,
    duration,
    progress,
    togglePlay,
    seekTo,
    audioProps: {
      src: track ? resolveMediaUrl(track.uri) : undefined,
      onTimeUpdate: syncProgress,
      onLoadedMetadata: syncProgress,
      onPlay: () => setPlaying(true),
      onPause: () => setPlaying(false),
      onEnded: () => setPlaying(false),
    },
  };
}
