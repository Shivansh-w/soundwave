import { Music2 } from "lucide-react";
import { Link } from "react-router";
import { getErrorMessage } from "../../api";
import { useDeleteAlbum } from "../../hooks/useMusicQueries";
import { useAuthStore } from "../../stores/authStore";
import type { AlbumSummary } from "../../types";
import { getArtistId, getArtistName } from "../../utils/music";

const palettes = [
  "from-violet-600 to-indigo-950",
  "from-orange-500 to-rose-950",
  "from-cyan-500 to-blue-950",
  "from-emerald-500 to-teal-950",
  "from-fuchsia-600 to-purple-950",
];

export function AlbumCard({ album, index }: { album: AlbumSummary; index: number }) {
  const user = useAuthStore((state) => state.user);
  const deleteAlbum = useDeleteAlbum();
  const canDelete =
    user?.role === "artist" && getArtistId(album.artist) === user.id;

  return (
    <div className="group relative rounded-xl bg-white/[0.035] transition hover:bg-white/[0.08]">
      <Link to={`/album/${encodeURIComponent(album.id)}`} className="block p-3">
        <div className={`grid aspect-square place-items-center rounded-lg bg-gradient-to-br ${palettes[index % palettes.length]} text-white/85`}>
          <Music2 className="size-12" aria-hidden="true" />
        </div>
        <p className="mt-3 truncate text-sm font-bold">{album.title}</p>
        <p className="mt-1 truncate text-xs text-white/45">{getArtistName(album.artist)}</p>
      </Link>
      {canDelete && (
        <button
          type="button"
          aria-label={`Delete ${album.title}`}
          disabled={deleteAlbum.isPending}
          onClick={() => {
            if (
              window.confirm(
                `Delete album "${album.title}"? This cannot be undone.`,
              )
            ) {
              deleteAlbum.mutate(album.id);
            }
          }}
          className="absolute right-5 top-5 z-10 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-rose-300 backdrop-blur transition hover:bg-rose-500/80 hover:text-white disabled:opacity-40"
        >
          {deleteAlbum.isPending ? "…" : "Delete"}
        </button>
      )}
      {deleteAlbum.isError && (
        <p role="alert" className="px-3 pb-3 text-xs text-rose-300">
          {getErrorMessage(deleteAlbum.error)}
        </p>
      )}
    </div>
  );
}
