import { usePlayerStore } from "../../stores/playerStore";
import type { ArtistSummary, Music } from "../../types";

interface TrackRowProps {
  music: Music;
  index: number;
  artist: ArtistSummary | string;
}

export function TrackRow({ music, index, artist }: TrackRowProps) {
  const onPlay = usePlayerStore((state) => state.playTrack);
  const active = usePlayerStore((state) => state.track?._id) === music._id;
  const setPlaying = usePlayerStore((state) => state.setPlaying);
  const isPlaying = usePlayerStore((state) => state.isPlaying);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        if (active) {
          setPlaying(!isPlaying);
        } else {
          onPlay({ ...music, artist });
        }
      }}
      className={`group grid w-full grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-3 border-b border-white/5 px-4 py-3 text-left last:border-0 hover:bg-white/[0.06] ${active ? "bg-[#1ed760]/10" : ""}`}
      aria-label={`Play ${music.title}`}
    >
      <span className="text-center text-sm text-white/40 group-hover:text-[#1ed760]">
        {index + 1}
      </span>
      <span className="min-w-0 block truncate text-sm font-semibold text-white">
        {music.title}
      </span>
      <span className="text-xs text-white/35 group-hover:text-[#1ed760]">
        {active && isPlaying ? "Ⅱ" : "▶"}
      </span>
    </button>
  );
}
