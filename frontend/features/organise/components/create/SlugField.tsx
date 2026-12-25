"use client";

import { useId } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { FieldError } from "@/common/components/form/FormField";
import { slugPreview } from "@/features/organise/services/tournamentForms.service";
import type { CreateTournamentValidatorType } from "@/features/organise/validators/tournamentValidators";

/** The tournament's web address. While it's empty it shows the one that will be made from the name. */
export function SlugField() {
  const id = useId();
  const { control } = useFormContext<CreateTournamentValidatorType>();
  const name = useWatch({ control, name: "name" });

  return (
    <Controller
      control={control}
      name="slug"
      render={({ field, fieldState: { error } }) => (
        <div className="flex flex-col gap-1.5 md:col-span-6">
          <label htmlFor={id} className="type-label text-on-surface">
            URL slug
          </label>
          <div
            className={`flex overflow-hidden rounded-lg border bg-surface-container-lowest transition-state focus-within:border-primary focus-within:outline-2 focus-within:outline-primary/20 ${error ? "border-error" : "border-outline-variant"}`}
          >
            <span className="flex items-center border-r border-outline-variant bg-surface-container-low px-3 type-mono text-on-surface-variant">
              /tournaments/
            </span>
            <input
              {...field}
              id={id}
              maxLength={100}
              autoCapitalize="none"
              spellCheck={false}
              placeholder={slugPreview(name) || "mumbai-monsoon-cup-2027"}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-hint ${id}-error` : `${id}-hint`}
              className="w-full min-w-0 bg-transparent px-3 py-2.5 type-mono text-on-surface outline-none placeholder:text-on-surface-variant/60"
            />
          </div>
          <span id={`${id}-hint`} className="text-label-sm text-on-surface-variant">
            Leave empty to make it from the name.
          </span>
          <FieldError id={id} error={error?.message} />
        </div>
      )}
    />
  );
}
