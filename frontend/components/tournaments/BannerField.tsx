"use client";

import { useId, useState } from "react";
import { ImagePlus } from "lucide-react";
import { BANNER_TYPES, MAX_BANNER_BYTES } from "@/constants/tournaments";

type BannerFieldProps = {
  /** "Tournament banner" by default. */
  label?: string;
  /** Form field name, "bannerImage" by default. */
  name?: string;
  /** Shown until a file is chosen. */
  hint?: string;
  required?: boolean;
  error?: string;
  /** Called with a message for an unusable file, or "" once a usable one is chosen. */
  onError: (message: string) => void;
};

/** Image picker, spanning a 12-column grid. Give it a new `key` to clear it. */
export function BannerField({
  label = "Tournament banner",
  name = "bannerImage",
  hint = "Upload banner (PNG, JPG or WebP · 16:9 · max 1 MB)",
  required,
  error,
  onError,
}: BannerFieldProps) {
  const errorId = useId();
  const [fileName, setFileName] = useState<string | null>(null);

  function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    let message = "";
    if (file && !BANNER_TYPES.includes(file.type)) message = "Choose a PNG, JPG or WebP image";
    else if (file && file.size > MAX_BANNER_BYTES) message = "Choose an image of 1 MB or less";
    if (message) input.value = "";
    setFileName(message ? null : (file?.name ?? null));
    onError(message);
  }

  return (
    <div className="flex flex-col gap-1.5 md:col-span-12">
      <span className="type-label text-on-surface">
        {label}
        {required && " *"}
      </span>
      {/* The input sits inside its label so the focus ring shows on the visible control. */}
      <label className="flex cursor-pointer items-center justify-between gap-gutter-sm rounded-lg border border-dashed border-outline bg-surface-container-low px-3.5 py-2 transition-state hover:bg-surface-container has-focus-visible:outline-2 has-focus-visible:outline-primary">
        <span className="flex min-w-0 items-center gap-gutter-sm">
          <ImagePlus className="size-4.5 shrink-0 text-primary" aria-hidden />
          <span className="truncate text-label-sm text-on-surface-variant">
            {fileName ?? hint}
          </span>
        </span>
        <span className="shrink-0 rounded-sm border border-outline-variant bg-surface-container-lowest px-2 py-0.5 text-label-sm text-primary">
          Browse
        </span>
        <input
          name={name}
          type="file"
          accept={BANNER_TYPES.join(",")}
          aria-label={label}
          aria-required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="sr-only"
          onChange={(event) => {
            // Handled here, so the form's onChange doesn't clear an error this just set.
            event.stopPropagation();
            pick(event.currentTarget);
          }}
        />
      </label>
      {error && (
        <span id={errorId} role="alert" className="text-label-sm text-error">
          {error}
        </span>
      )}
    </div>
  );
}
