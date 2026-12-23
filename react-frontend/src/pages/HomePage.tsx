import { useMemo, useState } from "react";
import { Link } from "react-router";
import { AlbumCard } from "../components/music/AlbumCard";
import { VirtualizedTrackTable } from "../components/music/VirtualizedTrackTable";
import { Button } from "../components/ui/Button";
import { InlineAlert } from "../components/ui/InlineAlert";
import { SearchInput } from "../components/ui/SearchInput";
import { QueryState } from "../components/ui/QueryState";
import { getErrorMessage } from "../api";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useInfiniteAlbums, useInfiniteMusics } from "../hooks/useMusicQueries";

export default function HomePage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350).trim();
  const songs = useInfiniteMusics(debouncedSearch);
  // Keep the Latest Albums preview pinned to the unfiltered feed so it shares
  // the ["albums", "infinite", ""] cache with /albums.
  const albums = useInfiniteAlbums("");

  const allSongs = useMemo(
    () => songs.data?.pages.flatMap((page) => page.musics) ?? [],
    [songs.data],
  );
  const allAlbums = useMemo(
    () => albums.data?.pages.flatMap((page) => page.albums) ?? [],
    [albums.data],
  );

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#16392b] via-[#17231d] to-[#17191a] p-7 sm:p-10">
        <div className="pointer-events-none absolute -right-10 -top-24 size-80 rounded-full bg-[#1ed760]/10 blur-3xl" />
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7af0a0]">
          Your sound, your space
        </p>
        <h1 className="mt-4 max-w-xl text-4xl font-black tracking-tight sm:text-5xl">
          Find the feeling in every song.
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-6 text-white/60">
          Browse your music library and let the next track set the tone.
        </p>
        <div className="mt-7 max-w-lg">
          <SearchInput
            label="Search tracks"
            placeholder="Search songs or artists"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
        </div>
      </section>

      <section>
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1ed760]">
            The collection
          </p>
          <h2 className="mt-1 text-2xl font-bold">Tracks</h2>
        </div>
        <QueryState
          isPending={songs.isPending}
          isError={songs.isError && !songs.isFetchNextPageError}
          error={songs.error}
          empty={allSongs.length === 0}
          loadingText="Loading tracks…"
          emptyText={
            debouncedSearch
              ? "No tracks match that search."
              : "No tracks yet. Artist uploads will show up here."
          }
        >
          <VirtualizedTrackTable tracks={allSongs} resetKey={debouncedSearch} />
          {songs.isFetchNextPageError && (
            <InlineAlert tone="error" className="mt-4">
              Could not load more tracks: {getErrorMessage(songs.error)}
            </InlineAlert>
          )}
          {songs.hasNextPage && (
            <div className="mt-4 flex justify-center">
              <Button
                variant="secondary"
                type="button"
                onClick={() => songs.fetchNextPage()}
                loading={songs.isFetchingNextPage}
                loadingText="Loading more..."
              >
                Load More
              </Button>
            </div>
          )}
        </QueryState>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1ed760]">
              Hand-picked worlds
            </p>
            <h2 className="mt-1 text-2xl font-bold">Latest Albums</h2>
          </div>
          <Link
            to="/albums"
            className="text-xs font-bold text-white/50 hover:text-white"
          >
            View all
          </Link>
        </div>
        <QueryState
          isPending={albums.isPending}
          isError={albums.isError && !albums.isFetchNextPageError}
          error={albums.error}
          empty={allAlbums.length === 0}
          loadingText="Loading albums…"
          emptyText="No albums have been created yet."
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {allAlbums.map((album, index) => (
              <AlbumCard key={album.id} album={album} index={index} />
            ))}
          </div>
        </QueryState>
      </section>
    </div>
  );
}
