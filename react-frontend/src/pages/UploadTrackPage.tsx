import { useRef, useState, type FormEvent } from "react";
import { Navigate } from "react-router";
import { getErrorMessage } from "../api";
import { useUploadMusic } from "../hooks/useMusicQueries";
import { useAuthStore } from "../stores/authStore";
import { Button } from "../components/ui/Button";
import { FileField } from "../components/ui/FileField";
import { InlineAlert } from "../components/ui/InlineAlert";
import { TextField } from "../components/ui/TextField";

const MAX_TRACK_SIZE_MB = 15;
const MAX_TRACK_SIZE_BYTES = MAX_TRACK_SIZE_MB * 1024 * 1024;

export default function UploadTrackPage() {
  const user = useAuthStore((state) => state.user);
  const uploadFormRef = useRef<HTMLFormElement>(null);
  const upload = useUploadMusic();
  const [validationError, setValidationError] = useState("");

  if (user?.role !== "artist") return <Navigate to="/" replace />;

  function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "").trim();
    const file = formData.get("music");
    if (!title) {
      setValidationError("Enter a track title.");
      return;
    }
    if (!(file instanceof File) || file.size === 0) {
      setValidationError("Choose an audio file to upload.");
      return;
    }
    if (file.size > MAX_TRACK_SIZE_BYTES) {
      setValidationError(
        `Audio file must be ${MAX_TRACK_SIZE_MB} MB or smaller.`,
      );
      return;
    }
    const uploadData = new FormData();
    uploadData.append("title", title);
    uploadData.append("music", file);
    upload.mutate(uploadData, {
      onSuccess: () => {
        uploadFormRef.current?.reset();
        setValidationError("");
      },
    });
  }

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1ed760]">
        Artist studio
      </p>
      <h1 className="mt-2 text-3xl font-black tracking-tight">
        Upload a track
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-white/50">
        Upload an audio track (max {MAX_TRACK_SIZE_MB} MB) to your library.
      </p>
      {validationError && (
        <InlineAlert tone="error" className="mt-6">
          {validationError}
        </InlineAlert>
      )}
      {upload.isError && (
        <InlineAlert tone="error" className="mt-6">
          {getErrorMessage(upload.error)}
        </InlineAlert>
      )}
      {upload.isSuccess && (
        <InlineAlert tone="success" className="mt-6">
          {upload.data.message}
        </InlineAlert>
      )}
      <section className="mt-8 rounded-2xl border border-white/8 bg-[#151617] p-6">
        <h2 className="text-lg font-bold">Upload a track</h2>
        <form
          ref={uploadFormRef}
          className="mt-6 space-y-4"
          onSubmit={handleUpload}
        >
          <TextField label="Track title" name="title" required />
          <FileField label="Audio file" name="music" required />
          <Button
            type="submit"
            loading={upload.isPending}
            loadingText="Uploading…"
          >
            Upload track
          </Button>
        </form>
      </section>
    </div>
  );
}
