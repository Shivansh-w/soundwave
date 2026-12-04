import { useEffect, useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { Music } from "../../types";
import { getArtistName } from "../../utils/music";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { SearchInput } from "../ui/SearchInput";
import { Button } from "../ui/Button";

interface TrackMultiSelectProps {
  tracks: Music[];
  selectedIds: Set<string>;
  onChange: (ids: Set<string>) => void;
  resetKey: number;
}

export function TrackMultiSelect({
  tracks,
  selectedIds,
  onChange,
  resetKey,
}: TrackMultiSelectProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250).trim().toLowerCase();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearch("");
  }, [resetKey]);

  const filteredTracks = useMemo(
    () =>
      tracks.filter((track) =>
        `${track.title} ${getArtistName(track.artist)}`
          .toLowerCase()
          .includes(debouncedSearch),
      ),
    [debouncedSearch, tracks],
  );

  // oxlint-disable-next-line react/incompatible-library
  const virtualizer = useVirtualizer({
    count: filteredTracks.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 44,
    overscan: 8,
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [debouncedSearch]);

  const toggle = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  };

  return (
    <fieldset className="space-y-3">
      <legend className="text-xs font-semibold text-white/55">Tracks</legend>
      <SearchInput
        label="Search tracks"
        value={search}
        onChange={(event) => setSearch(event.currentTarget.value)}
        placeholder="Search tracks or artists"
        className="rounded-lg py-2"
      />
      <div className="flex items-center justify-between text-xs text-white/55">
        <span>{selectedIds.size} selected</span>
        {selectedIds.size > 0 && (
          <Button
            variant="ghost"
            type="button"
            onClick={() => onChange(new Set())}
            className="px-2 py-1 text-[#1ed760]"
          >
            Clear
          </Button>
        )}
      </div>
      {tracks.length === 0 ? (
        <p className="rounded-lg border border-white/8 p-4 text-sm text-white/45">
          Upload a track first to add it to an album.
        </p>
      ) : filteredTracks.length === 0 ? (
        <p className="rounded-lg border border-white/8 p-4 text-sm text-white/45">
          No tracks match that search.
        </p>
      ) : (
        <div
          ref={scrollRef}
          className="max-h-56 overflow-auto rounded-lg border border-white/8 p-2 thin-scrollbar"
        >
          <div
            className="relative"
            style={{ height: `${virtualizer.getTotalSize()}px` }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const track = filteredTracks[virtualRow.index];
              return (
                <label
                  key={track._id}
                  className="absolute left-0 flex w-full items-center gap-3 rounded px-2 text-sm text-white/75 hover:bg-white/5"
                  style={{
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.has(track._id)}
                    onChange={() => toggle(track._id)}
                    className="accent-[#1ed760]"
                  />
                  <span className="min-w-0">
                    <span className="block truncate">{track.title}</span>
                    <span className="block truncate text-xs text-white/40">
                      {getArtistName(track.artist)}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </fieldset>
  );
}
