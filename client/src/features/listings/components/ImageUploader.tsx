import { useRef, useState, type DragEvent } from "react";
import { ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { uploadImage } from "@/hooks/useImageUpload";
import { thumbnail } from "@/lib/images";
import { cn } from "@/lib/utils";

type ImageUploaderProps = {
  value: string[];
  onChange: (urls: string[]) => void;
  max: number;
  error?: string;
};

/** Drag-and-drop or click to upload images; the first one is the cover. */
export function ImageUploader({ value, onChange, max, error }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [dragging, setDragging] = useState(false);
  const remaining = max - value.length - uploading;

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? []).slice(0, Math.max(remaining, 0));
    if (!files.length) {
      if (remaining <= 0) toast.error(`You can add up to ${max} photos`);
      return;
    }
    setUploading((n) => n + files.length);
    const results = await Promise.allSettled(files.map(uploadImage));
    setUploading((n) => n - files.length);

    const urls = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    if (urls.length) onChange([...value, ...urls]);
    for (const r of results) if (r.status === "rejected") toast.error((r.reason as Error).message);
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void handleFiles(e.dataTransfer.files);
  };

  const makeCover = (index: number) => onChange([value[index]!, ...value.filter((_, i) => i !== index)]);
  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        disabled={remaining <= 0}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition",
          dragging ? "border-brand-500 bg-brand-50 dark:bg-brand-950/40" : "border-zinc-300 hover:border-brand-400 dark:border-zinc-700",
          error && "border-red-500",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        <ImagePlus className="size-8 text-brand-600" />
        <span className="font-medium">Drop photos here or click to browse</span>
        <span className="text-xs text-zinc-500">
          JPG, PNG or WebP · up to 2 MB each · {value.length}/{max} added
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        hidden
        onChange={(e) => {
          void handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

      {(value.length > 0 || uploading > 0) && (
        <ul className="grid grid-cols-3 gap-3">
          {value.map((url, i) => (
            <li key={url} className="group relative aspect-square overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
              <img src={thumbnail(url)} alt={`Photo ${i + 1}`} loading="lazy" decoding="async" className="size-full object-cover" />
              {i === 0 && (
                <span className="absolute top-2 left-2 rounded-full bg-zinc-900/75 px-2 py-0.5 text-[11px] font-semibold text-white">Cover</span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-black/60 p-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                {i > 0 && (
                  <button type="button" onClick={() => makeCover(i)} className="rounded-lg bg-white/90 p-1.5 text-zinc-800 hover:bg-white" aria-label={`Make photo ${i + 1} the cover`} title="Make cover">
                    <Star className="size-4" />
                  </button>
                )}
                <button type="button" onClick={() => remove(i)} className="rounded-lg bg-white/90 p-1.5 text-red-600 hover:bg-white" aria-label={`Remove photo ${i + 1}`} title="Remove">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ))}
          {Array.from({ length: uploading }, (_, i) => (
            <li key={`uploading-${i}`} className="grid aspect-square place-items-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
              <Loader2 className="size-6 animate-spin text-zinc-400" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
