import { Link, Navigate, useParams } from "react-router";
import { getErrorMessage } from "../api";
import { useAlbum } from "../hooks/useMusicQueries";
import { getArtistName } from "../utils/music";
import { TrackRow } from "../components/music/TrackRow";

export default function AlbumPage() {
  const { albumId } = useParams();
  const album = useAlbum(albumId ?? "");
  if (!albumId) return <Navigate to="/albums" replace />;

  if (album.isPending) {
    return <p className="py-12 text-sm text-white/50">Loading album…</p>;
  }
  if (album.isError) {
    return (
      <div
        role="alert"
        className="rounded-xl bg-rose-400/10 p-5 text-sm text-rose-300"
      >
        Could not load album: {getErrorMessage(album.error)}
      </div>
    );
  }

  const currentAlbum = album.data.album;

  return (
    <div>
      <Link to="/albums" className="text-sm text-white/50 hover:text-white">
        ← Back to library
      </Link>
      <section className="mt-6 flex flex-col gap-6 rounded-2xl bg-gradient-to-br from-[#263b31] to-[#151817] p-6 sm:flex-row sm:items-end sm:p-9">
        <div className="grid size-44 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#1ed760] to-emerald-950 text-7xl text-white shadow-xl shadow-black/20">
          ♪
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/55">
            Album
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
            {currentAlbum.title}
          </h1>
          <p className="mt-3 text-sm text-white/65">
            {getArtistName(currentAlbum.artist)}
          </p>
          <p className="mt-1 text-xs text-white/40">
            {currentAlbum.musics.length} tracks
          </p>
        </div>
      </section>

      <section className="mt-8">
        {currentAlbum.musics.length === 0 ? (
          <p className="rounded-xl border border-white/5 bg-white/[0.025] p-5 text-sm text-white/50">
            This album does not have any tracks yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-white/5 bg-white/[0.025]">
            {currentAlbum.musics.map((music, index) => (
              <TrackRow
                key={music.id}
                music={music}
                index={index}
                artist={currentAlbum.artist}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
