import { Link } from "react-router";
import type { AlbumSummary } from "../../types";
import { getArtistName } from "../../utils/music";

const palettes = [
  "from-violet-600 to-indigo-950",
  "from-orange-500 to-rose-950",
  "from-cyan-500 to-blue-950",
  "from-emerald-500 to-teal-950",
  "from-fuchsia-600 to-purple-950",
];

export function AlbumCard({ album, index }: { album: AlbumSummary; index: number }) {
  return (
    <Link
      to={`/album/${encodeURIComponent(album._id)}`}
      className="group rounded-xl bg-white/[0.035] p-3 transition hover:bg-white/[0.08]"
    >
      <div className={`grid aspect-square place-items-center rounded-lg bg-gradient-to-br ${palettes[index % palettes.length]} text-5xl text-white/85`}>♪</div>
      <p className="mt-3 truncate text-sm font-bold">{album.title}</p>
      <p className="mt-1 truncate text-xs text-white/45">{getArtistName(album.artist)}</p>
    </Link>
  );
}
