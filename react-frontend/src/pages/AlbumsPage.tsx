import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { getErrorMessage } from "../api";
import { AlbumCard } from "../components/music/AlbumCard";
import { CreateAlbumPopup } from "./CreateAlbumPopup";
import { Button } from "../components/ui/Button";
import { InlineAlert } from "../components/ui/InlineAlert";
import { SearchInput } from "../components/ui/SearchInput";
import { QueryState } from "../components/ui/QueryState";
import { useInfiniteAlbums } from "../hooks/useMusicQueries";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useAuthStore } from "../stores/authStore";

export default function AlbumsPage() {
  const role = useAuthStore((state) => state.user?.role);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedAlbumSearch = useDebouncedValue(search, 350).trim();
  const albums = useInfiniteAlbums(debouncedAlbumSearch);

  const allAlbums = useMemo(
    () => albums.data?.pages.flatMap((page) => page.albums) ?? [],
    [albums.data],
  );

  return (
    <>
      <section>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1ed760]">
              The collection
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight">Albums</h1>
          </div>
          {role === "artist" && (
            <Button
              type="button"
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center gap-1.5"
            >
              <Plus className="size-4" aria-hidden="true" />
              Create Album
            </Button>
          )}
        </div>
        <div className="mt-6 max-w-md">
          <SearchInput
            label="Search albums"
            placeholder="Search albums or artists"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
        </div>
        <QueryState
          isPending={albums.isPending}
          isError={albums.isError && !albums.isFetchNextPageError}
          error={albums.error}
          empty={allAlbums.length === 0}
          loadingText="Loading albums…"
          emptyText={
            debouncedAlbumSearch
              ? "No albums match that search."
              : "No albums have been created yet."
          }
        >
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {allAlbums.map((album, index) => (
              <AlbumCard key={album.id} album={album} index={index} />
            ))}
          </div>
          {albums.isFetchNextPageError && (
            <InlineAlert tone="error" className="mt-4">
              Could not load more albums: {getErrorMessage(albums.error)}
            </InlineAlert>
          )}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-white/55">
            <span>
              Showing {allAlbums.length}{" "}
              {allAlbums.length === 1 ? "album" : "albums"}
            </span>
            {albums.hasNextPage && (
              <Button
                variant="secondary"
                type="button"
                onClick={() => albums.fetchNextPage()}
                loading={albums.isFetchingNextPage}
                loadingText="Loading more..."
              >
                Load More
              </Button>
            )}
          </div>
        </QueryState>
      </section>
      {isOpen && (
        <CreateAlbumPopup isOpen={isOpen} onClose={() => setIsOpen(false)} />
      )}
    </>
  );
}
