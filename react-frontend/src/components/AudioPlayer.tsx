import { Music2, Pause, Play } from "lucide-react";
import { useRef } from "react";
import { useAudioPlayer } from "../hooks/useAudioPlayer";
import { getArtistName } from "../utils/music";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${remainder}`;
}

export function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const {
    track,
    isPlaying,
    currentTime,
    duration,
    progress,
    togglePlay,
    seekTo,
    audioProps,
  } = useAudioPlayer(audioRef);

  return (
    <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#151617]/95 px-4 py-3 backdrop-blur-xl md:px-7">
      <audio ref={audioRef} {...audioProps} />
      <div className="mx-auto grid max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-md bg-gradient-to-br from-emerald-500 to-teal-900 text-white">
            <Music2 className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {track?.title ?? "Choose a track"}
            </p>
            <p className="truncate text-xs text-white/55">
              {track
                ? getArtistName(track.artist)
                : "Your music will appear here"}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 flex-col items-center gap-1">
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full bg-white text-lg text-black transition hover:scale-105 disabled:opacity-40"
            aria-label={isPlaying ? "Pause" : "Play"}
            disabled={!track}
            onClick={togglePlay}
          >
            {isPlaying ? (
              <Pause className="size-4 fill-current" aria-hidden="true" />
            ) : (
              <Play
                className="size-4 translate-x-[1px] fill-current"
                aria-hidden="true"
              />
            )}
          </button>
          <div className="hidden w-[min(42vw,520px)] items-center gap-2 sm:flex">
            <span className="w-9 text-right text-[10px] tabular-nums text-white/45">
              {formatTime(currentTime)}
            </span>
            <input
              aria-label="Track progress"
              type="range"
              min={0}
              max={duration || 0}
              value={Math.min(currentTime, duration || 0)}
              onChange={(event) => seekTo(event.currentTarget.valueAsNumber)}
              style={{
                background: `linear-gradient(to right, #1ed760 ${progress}%, #555 ${progress}%)`,
              }}
              className="h-1 w-full cursor-pointer appearance-none rounded-full accent-[#1ed760]"
            />
            <span className="w-9 text-[10px] tabular-nums text-white/45">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        <div className="justify-self-end text-xs text-white/40">
          Now playing
        </div>
      </div>
    </footer>
  );
}
