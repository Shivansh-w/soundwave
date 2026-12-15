import { useState } from "react";
import { Link } from "react-router";
import { AlbumCard } from "../components/music/AlbumCard";
import { VirtualizedTrackTable } from "../components/music/VirtualizedTrackTable";
import { SearchInput } from "../components/ui/SearchInput";
import { QueryState } from "../components/ui/QueryState";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useAlbums, useMusics } from "../hooks/useMusicQueries";
import { getArtistName } from "../utils/music";

export default function HomePage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250).trim().toLowerCase();
  const songs = useMusics();
  const albums = useAlbums();

  const visibleSongs = (songs.data?.musics ?? []).filter((music) =>
    `${music.title} ${getArtistName(music.artist)}`
      .toLowerCase()
      .includes(debouncedSearch),
  );
  const visibleAlbums = (albums.data?.albums ?? []).filter((album) =>
    `${album.title} ${getArtistName(album.artist)}`
      .toLowerCase()
      .includes(debouncedSearch),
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
            label="Search tracks and albums"
            placeholder="Search songs or albums"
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
          isError={songs.isError}
          error={songs.error}
          empty={visibleSongs.length === 0}
          loadingText="Loading tracks…"
          emptyText={
            debouncedSearch
              ? "No tracks match that search."
              : "No tracks yet. Artist uploads will show up here."
          }
        >
          <VirtualizedTrackTable
            tracks={visibleSongs}
            resetKey={debouncedSearch}
          />
        </QueryState>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1ed760]">
              Hand-picked worlds
            </p>
            <h2 className="mt-1 text-2xl font-bold">Albums</h2>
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
          isError={albums.isError}
          error={albums.error}
          empty={visibleAlbums.length === 0}
          loadingText="Loading albums…"
          emptyText={
            debouncedSearch
              ? "No albums match that search."
              : "No albums have been created yet."
          }
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visibleAlbums.slice(0, 5).map((album, index) => (
              <AlbumCard key={album.id} album={album} index={index} />
            ))}
          </div>
        </QueryState>
      </section>
    </div>
  );
}
