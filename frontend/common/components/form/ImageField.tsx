"use client";

import { useId } from "react";
import { ImagePlus, X } from "lucide-react";
import { cn } from "@/common/lib/utils";
import { Button } from "@/common/components/ui/button";
import { BANNER_TYPES } from "@/common/constants/forms";
import { FieldError } from "./FormField";

type ImageFieldProps = {
  label: string;
  /** Shown until a file is chosen. */
  hint: string;
  error?: string;
  value: File | null;
  onChange: (file: File | null) => void;
  onBlur?: () => void;
  ref?: React.Ref<HTMLInputElement>;
  className?: string;
};

/** Image picker for a `Controller`, as wide as a 12-column grid unless `className` says otherwise. `optionalImageField` checks the file. */
export function ImageField({ label, hint, error, value, onChange, onBlur, ref, className }: ImageFieldProps) {
  const id = useId();

  return (
    <div className={cn("flex flex-col gap-1.5 md:col-span-12", className)}>
      <span className="type-label text-on-surface">{label}</span>
      <div className="flex items-center gap-gutter-xs">
        {/* The input sits inside its label so the focus ring shows on the visible control. */}
        <label className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-gutter-sm rounded-lg border border-dashed border-outline bg-surface-container-low px-3.5 py-2 transition-state hover:bg-surface-container has-focus-visible:outline-2 has-focus-visible:outline-primary">
          <span className="flex min-w-0 items-center gap-gutter-sm">
            <ImagePlus className="size-4.5 shrink-0 text-primary" aria-hidden />
            <span className="truncate text-label-sm text-on-surface-variant">{value?.name ?? hint}</span>
          </span>
          <span className="shrink-0 rounded-sm border border-outline-variant bg-surface-container-lowest px-2 py-0.5 text-label-sm text-primary">
            Browse
          </span>
          <input
            ref={ref}
            type="file"
            accept={BANNER_TYPES.join(",")}
            aria-label={label}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="sr-only"
            onBlur={onBlur}
            onChange={(event) => {
              const file = event.target.files?.[0];
              // The form keeps the file. Clearing the input lets the same one be chosen again.
              event.target.value = "";
              if (file) onChange(file);
            }}
          />
        </label>
        {value && (
          <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${value.name}`} onClick={() => onChange(null)}>
            <X aria-hidden />
          </Button>
        )}
      </div>
      <FieldError id={id} error={error} />
    </div>
  );
}
