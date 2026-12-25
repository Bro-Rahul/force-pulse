"use client";

import { useCallback, useId } from "react";
import { ImagePlus, Upload } from "lucide-react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { FieldError } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { BANNER_TYPES } from "@/common/constants/forms";
import { SPORT_LABELS } from "@/common/constants/sports";
import { GAME_BANNERS } from "@/common/constants/sports";
import type { CreateTournamentValidatorType } from "@/features/organise/validators/tournamentValidators";

/** Shows a chosen file through an object URL that is freed with the image. */
function FilePreview({ file }: { file: File }) {
  const show = useCallback(
    (image: HTMLImageElement) => {
      const url = URL.createObjectURL(file);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  // eslint-disable-next-line @next/next/no-img-element -- a local file, so there is nothing to optimise
  return <img ref={show} alt="Your banner" className="size-full object-cover" />;
}

/** Banner picker with a preview: the chosen file, or the sport's own banner that is used without one. */
export function BannerField() {
  const id = useId();
  const { control, setValue } = useFormContext<CreateTournamentValidatorType>();
  const sport = useWatch({ control, name: "sport" });
  const sportBanner = sport && GAME_BANNERS[sport];

  return (
    <Controller
      control={control}
      name="bannerImage"
      render={({ field: { value, ref, onBlur }, fieldState: { error } }) => (
        <div
          role="group"
          aria-label="Tournament banner"
          className="flex flex-col items-start gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-low p-gutter-md sm:flex-row sm:items-center md:col-span-12"
        >
          <div className="flex aspect-video w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-outline-variant bg-surface-container text-on-surface-variant sm:w-44">
            {value && !error ? (
              <FilePreview file={value} />
            ) : sportBanner ? (
              // eslint-disable-next-line @next/next/no-img-element -- also uploaded as is, so this is the same download
              <img src={sportBanner} alt={`${SPORT_LABELS[sport]} banner`} className="size-full object-cover" />
            ) : (
              <ImagePlus className="size-6" aria-hidden />
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {/* The input sits inside its label so the focus ring shows on the visible control. */}
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-gutter-md py-1.5 type-label text-on-surface transition-state hover:bg-surface-container has-focus-visible:outline-2 has-focus-visible:outline-primary">
                <Upload className="size-4" aria-hidden />
                {value ? "Replace banner" : "Upload banner"}
                <input
                  ref={ref}
                  type="file"
                  accept={BANNER_TYPES.join(",")}
                  aria-label="Tournament banner"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${id}-hint ${id}-error` : `${id}-hint`}
                  className="sr-only"
                  onBlur={onBlur}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    // The form keeps the file. Clearing the input lets the same one be chosen again.
                    event.target.value = "";
                    if (file) setValue("bannerImage", file, { shouldValidate: true });
                  }}
                />
              </label>
              {value && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setValue("bannerImage", null, { shouldValidate: true })}
                >
                  Remove
                </Button>
              )}
              <span className="rounded-sm bg-surface-variant px-2 py-0.5 type-mono text-on-surface-variant">
                16:9 · max 1 MB
              </span>
            </div>
            <p id={`${id}-hint`} className="text-label-sm wrap-anywhere text-on-surface-variant">
              {value?.name ??
                (sportBanner
                  ? `We'll use this ${SPORT_LABELS[sport].toLowerCase()} banner unless you upload your own.`
                  : "Optional. Without one, we'll use a banner that matches the sport.")}
            </p>
            <FieldError id={id} error={error?.message} />
          </div>
        </div>
      )}
    />
  );
}
