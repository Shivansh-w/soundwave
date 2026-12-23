import { Pause, Play } from "lucide-react";
import { usePlayerStore } from "../../stores/playerStore";
import type { ArtistSummary, Music } from "../../types";
import { getArtistName } from "../../utils/music";

interface TrackRowProps {
  music: Music;
  index: number;
  artist: ArtistSummary | string;
  albumId: string;
  canRemove?: boolean;
  isRemoving?: boolean;
  onRemove?: () => void;
}

export function TrackRow({
  music,
  index,
  artist,
  albumId,
  canRemove = false,
  isRemoving = false,
  onRemove,
}: TrackRowProps) {
  const onPlay = usePlayerStore((state) => state.playTrack);
  const active = usePlayerStore((state) => state.track?.id) === music.id;
  const setPlaying = usePlayerStore((state) => state.setPlaying);
  const isPlaying = usePlayerStore((state) => state.isPlaying);

  const handleTogglePlay = () => {
    if (active) {
      setPlaying(!isPlaying);
    } else {
      onPlay({ ...music, artist }, albumId);
    }
  };

  return (
    <div
      className={`group flex items-center gap-2 border-b border-white/5 px-4 py-3 last:border-0 hover:bg-white/[0.06] ${active ? "bg-[#1ed760]/10" : ""}`}
    >
      <button
        type="button"
        onClick={handleTogglePlay}
        className="grid min-w-0 flex-1 grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-3 text-left"
        aria-label={`Play ${music.title}`}
      >
        <span className="text-center text-sm text-white/40 group-hover:text-[#1ed760]">
          {index + 1}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-white">
            {music.title}
          </span>
          <span className="mt-0.5 block truncate text-xs text-white/45">
            {getArtistName(artist)}
          </span>
        </span>
        <span className="text-xs text-white/35 group-hover:text-[#1ed760]">
          {active && isPlaying ? (
            <Pause className="size-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="size-3.5 fill-current" aria-hidden="true" />
          )}
        </span>
      </button>
      {canRemove && onRemove && (
        <button
          type="button"
          aria-label={`Remove ${music.title} from album`}
          disabled={isRemoving}
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
          className="shrink-0 rounded-full px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-400/15 disabled:opacity-40"
        >
          {isRemoving ? "…" : "Remove"}
        </button>
      )}
    </div>
  );
}
