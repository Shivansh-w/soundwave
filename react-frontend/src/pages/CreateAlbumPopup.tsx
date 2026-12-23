import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useCreateAlbum, useInfiniteMusics } from "../hooks/useMusicQueries";
import { TrackMultiSelect } from "../components/music/TrackMultiSelect";
import { Button } from "../components/ui/Button";
import { InlineAlert } from "../components/ui/InlineAlert";
import { TextField } from "../components/ui/TextField";
import { getErrorMessage } from "../api";

interface CreateAlbumPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateAlbumPopup({ isOpen, onClose }: CreateAlbumPopupProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState("");
  const [trackSearch, setTrackSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [validationError, setValidationError] = useState("");
  const debouncedSearch = useDebouncedValue(trackSearch, 350).trim();
  const songs = useInfiniteMusics(debouncedSearch);
  const createAlbum = useCreateAlbum();
  const allSongs = useMemo(
    () => songs.data?.pages.flatMap((page) => page.musics) ?? [],
    [songs.data],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  function closeAndReset() {
    setTitle("");
    setTrackSearch("");
    setSelectedIds(new Set());
    setValidationError("");
    createAlbum.reset();
    onClose();
  }

  function handleCreateAlbum(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");
    const normalizedTitle = title.trim();
    if (!normalizedTitle) {
      setValidationError("Enter an album title.");
      return;
    }
    if (selectedIds.size === 0) {
      setValidationError("Select at least one track.");
      return;
    }
    createAlbum.mutate(
      { title: normalizedTitle, musics: Array.from(selectedIds) },
      {
        onSuccess: () => closeAndReset(),
      },
    );
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={closeAndReset}
      onClick={(event) => {
        if (event.target === dialogRef.current) closeAndReset();
      }}
      className="m-auto w-full max-w-lg rounded-xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl backdrop:bg-slate-950/75 backdrop:backdrop-blur-xs"
    >
      <div className="bg-[#151617] p-6">
        <h2 className="text-lg font-bold">Create an album</h2>
        <p className="mt-1 text-xs text-white/45">
          Choose from tracks already in your library.
        </p>
        {validationError && (
          <InlineAlert tone="error" className="mt-4">
            {validationError}
          </InlineAlert>
        )}
        {createAlbum.isError && (
          <InlineAlert tone="error" className="mt-4">
            {getErrorMessage(createAlbum.error)}
          </InlineAlert>
        )}
        <form className="mt-6 space-y-4" onSubmit={handleCreateAlbum}>
          <TextField
            label="Album title"
            name="albumTitle"
            value={title}
            onChange={(event) => setTitle(event.currentTarget.value)}
            required
          />
          <div className="space-y-3">
            <TrackMultiSelect
              tracks={allSongs}
              selectedIds={selectedIds}
              onChange={setSelectedIds}
              search={trackSearch}
              onSearchChange={setTrackSearch}
              searchQuery={debouncedSearch}
              isLoading={songs.isPending}
              error={
                songs.isError && !songs.isFetchNextPageError
                  ? getErrorMessage(songs.error)
                  : undefined
              }
            />
            {songs.isFetchNextPageError && (
              <InlineAlert tone="error">
                Could not load more tracks: {getErrorMessage(songs.error)}
              </InlineAlert>
            )}
            {songs.hasNextPage && (
              <div className="flex justify-center">
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => songs.fetchNextPage()}
                  loading={songs.isFetchingNextPage}
                  loadingText="Loading more..."
                  className="px-4 py-1.5 text-xs"
                >
                  Load More
                </Button>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" type="button" onClick={closeAndReset}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={createAlbum.isPending}
              loadingText="Creating…"
            >
              Create album
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
