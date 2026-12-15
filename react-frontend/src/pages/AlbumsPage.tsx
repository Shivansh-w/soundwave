import { useEffect, useMemo, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { AlbumCard } from "../components/music/AlbumCard";
import { CreateAlbumPopup } from "./CreateAlbumPopup";
import { Button } from "../components/ui/Button";
import { SearchInput } from "../components/ui/SearchInput";
import { QueryState } from "../components/ui/QueryState";
import { useAlbums } from "../hooks/useMusicQueries";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { getArtistName } from "../utils/music";
import { useAuthStore } from "../stores/authStore";

export default function AlbumsPage() {
  const role = useAuthStore((state) => state.user?.role);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250).trim().toLowerCase();
  const albums = useAlbums();

  const filteredAlbums = useMemo(
    () =>
      (albums.data?.albums ?? []).filter((album) =>
        `${album.title} ${getArtistName(album.artist)}`
          .toLowerCase()
          .includes(debouncedSearch),
      ),
    [albums.data?.albums, debouncedSearch],
  );

  // oxlint-disable-next-line react/incompatible-library
  const table = useReactTable({
    data: filteredAlbums,
    columns: [{ id: "album", accessorKey: "id" }],
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 12 } },
  });

  useEffect(() => {
    table.setPageIndex(0);
  }, [debouncedSearch, table]);

  const pageRows = table.getRowModel().rows;
  const pageIndex = table.getState().pagination.pageIndex;
  const pageSize = table.getState().pagination.pageSize;
  const first = filteredAlbums.length === 0 ? 0 : pageIndex * pageSize + 1;
  const last = Math.min((pageIndex + 1) * pageSize, filteredAlbums.length);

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
            <Button type="button" onClick={() => setIsOpen(true)}>
              + Create Album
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
          isError={albums.isError}
          error={albums.error}
          empty={filteredAlbums.length === 0}
          loadingText="Loading albums…"
          emptyText={
            debouncedSearch
              ? "No albums match that search."
              : "No albums have been created yet."
          }
        >
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {pageRows.map((row) => {
              const album = row.original;
              return (
                <AlbumCard key={album.id} album={album} index={row.index} />
              );
            })}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-white/55">
            <span>
              Showing {first}-{last} of {filteredAlbums.length} albums
            </span>
            <div className="flex items-center gap-2">
              <label>
                <span className="mr-2">Per page</span>
                <select
                  value={pageSize}
                  onChange={(event) =>
                    table.setPageSize(Number(event.currentTarget.value))
                  }
                  className="rounded-md border border-white/10 bg-[#151617] px-2 py-1 text-white"
                >
                  {[12, 24, 48].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
              <Button
                variant="secondary"
                type="button"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
                className="px-3 py-1"
              >
                First
              </Button>
              <Button
                variant="secondary"
                type="button"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="px-3 py-1"
              >
                Prev
              </Button>
              <span>
                Page {table.getPageCount() === 0 ? 0 : pageIndex + 1} /{" "}
                {table.getPageCount()}
              </span>
              <Button
                variant="secondary"
                type="button"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="px-3 py-1"
              >
                Next
              </Button>
              <Button
                variant="secondary"
                type="button"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
                className="px-3 py-1"
              >
                Last
              </Button>
            </div>
          </div>
        </QueryState>
      </section>
      {isOpen && (
        <CreateAlbumPopup isOpen={isOpen} onClose={() => setIsOpen(false)} />
      )}
    </>
  );
}
