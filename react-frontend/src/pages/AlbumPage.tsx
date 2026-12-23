import { ArrowLeft, Music2 } from "lucide-react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { getErrorMessage } from "../api";
import {
  useAlbum,
  useDeleteAlbum,
  useRemoveMusicFromAlbum,
} from "../hooks/useMusicQueries";
import { useAuthStore } from "../stores/authStore";
import { getArtistId, getArtistName } from "../utils/music";
import { TrackRow } from "../components/music/TrackRow";
import { Button } from "../components/ui/Button";
import { InlineAlert } from "../components/ui/InlineAlert";

export default function AlbumPage() {
  const { albumId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const album = useAlbum(albumId ?? "");
  const deleteAlbum = useDeleteAlbum();
  const removeMusicFromAlbum = useRemoveMusicFromAlbum();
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
  const canDelete =
    user?.role === "artist" && getArtistId(currentAlbum.artist) === user.id;

  return (
    <div>
      <Link
        to="/albums"
        className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-white"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to library
      </Link>
      {deleteAlbum.isError && (
        <InlineAlert tone="error" className="mt-4">
          {getErrorMessage(deleteAlbum.error)}
        </InlineAlert>
      )}
      <section className="mt-6 flex flex-col gap-6 rounded-2xl bg-gradient-to-br from-[#263b31] to-[#151817] p-6 sm:flex-row sm:items-end sm:justify-between sm:p-9">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
          <div className="grid size-44 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#1ed760] to-emerald-950 text-white shadow-xl shadow-black/20">
            <Music2 className="size-16" aria-hidden="true" />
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
        </div>
        {canDelete && (
          <Button
            variant="secondary"
            type="button"
            loading={deleteAlbum.isPending}
            loadingText="Deleting…"
            onClick={() => {
              if (
                window.confirm(
                  `Delete album "${currentAlbum.title}"? This cannot be undone.`,
                )
              ) {
                deleteAlbum.mutate(currentAlbum.id, {
                  onSuccess: () => navigate("/albums", { replace: true }),
                });
              }
            }}
            className="self-start border-rose-400/40 text-rose-300 hover:border-rose-400 hover:bg-rose-400/10 hover:text-rose-200 sm:self-end"
          >
            Delete album
          </Button>
        )}
      </section>

      <section className="mt-8">
        {removeMusicFromAlbum.isError && (
          <InlineAlert tone="error" className="mb-4">
            {getErrorMessage(removeMusicFromAlbum.error)}
          </InlineAlert>
        )}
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
                artist={music.artist}
                albumId={currentAlbum.id}
                canRemove={canDelete}
                isRemoving={
                  removeMusicFromAlbum.isPending &&
                  removeMusicFromAlbum.variables?.musicId === music.id
                }
                onRemove={() => {
                  if (
                    window.confirm(
                      `Remove "${music.title}" from "${currentAlbum.title}"? The track will stay in the library.`,
                    )
                  ) {
                    removeMusicFromAlbum.mutate({
                      albumId: currentAlbum.id,
                      musicId: music.id,
                    });
                  }
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
