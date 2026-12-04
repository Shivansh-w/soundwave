import { useEffect, useMemo, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import type { Music } from "../../types";
import { getArtistName } from "../../utils/music";
import { usePlayerStore } from "../../stores/playerStore";

interface VirtualizedTrackTableProps {
  tracks: Music[];
  resetKey: string;
}

export function VirtualizedTrackTable({
  tracks,
  resetKey,
}: VirtualizedTrackTableProps) {
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const activeTrackId = usePlayerStore((state) => state.track?._id);
  const onPlay = usePlayerStore((state) => state.playTrack);
  const setPlaying = usePlayerStore((state) => state.setPlaying);
  const scrollRef = useRef<HTMLDivElement>(null);
  const columns = useMemo<ColumnDef<Music>[]>(
    () => [
      {
        id: "number",
        header: "#",
        size: 48,
        cell: ({ row }) => row.index + 1,
      },
      { accessorKey: "title", header: "Title", size: 320 },
      {
        id: "artist",
        header: "Artist",
        size: 220,
        cell: ({ row }) => getArtistName(row.original.artist),
      },
      {
        id: "play",
        header: "Play",
        size: 64,
        cell: ({ row }) => (
          <button
            type="button"
            aria-label={`Play ${row.original.title}`}
            onClick={(event) => {
              event.stopPropagation();
              if (row.original._id === activeTrackId) {
                setPlaying(!isPlaying);
              } else {
                onPlay(row.original);
              }
            }}
            className="rounded-full px-3 py-2 text-sm text-[#1ed760] hover:bg-white/5"
          >
            {isPlaying && row.original._id === activeTrackId ? "Ⅱ" : "▶"}
          </button>
        ),
      },
    ],
    [activeTrackId, onPlay, isPlaying, setPlaying],
  );

  // oxlint-disable-next-line react/incompatible-library
  const table = useReactTable({
    data: tracks,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });
  const rows = table.getRowModel().rows;
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 56,
    overscan: 8,
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [resetKey]);

  return (
    <div
      ref={scrollRef}
      className="max-h-[480px] overflow-auto rounded-xl border border-white/5 bg-white/[0.025] thin-scrollbar"
      role="table"
      aria-label="Music tracks"
    >
      <div className="sticky top-0 z-10 grid grid-cols-[48px_minmax(180px,1fr)_minmax(140px,.7fr)_64px] bg-[#151617] text-xs font-semibold uppercase tracking-wide text-white/50">
        {table.getHeaderGroups().flatMap((headerGroup) =>
          headerGroup.headers.map((header) => (
            <div key={header.id} className="px-3 py-3">
              {flexRender(header.column.columnDef.header, header.getContext())}
            </div>
          )),
        )}
      </div>
      <div
        className="relative"
        style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const row = rows[virtualRow.index];
          return (
            <div
              key={row.id}
              role="row"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onPlay(row.original);
                }
              }}
              onClick={() => onPlay(row.original)}
              className={`absolute left-0 grid w-full cursor-pointer grid-cols-[48px_minmax(180px,1fr)_minmax(140px,.7fr)_64px] items-center border-b border-white/5 px-0 text-sm hover:bg-white/[0.06] ${row.original._id === activeTrackId ? "bg-[#1ed760]/10" : ""}`}
              style={{
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start}px)`,
              }}
            >
              {row.getVisibleCells().map((cell) => (
                <div key={cell.id} role="cell" className="min-w-0 px-3 py-3">
                  <div className="truncate">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
