"use client";

import { Controller, useFormContext } from "react-hook-form";
import { TextField } from "@/common/components/form/FormField";
import { ImageField } from "@/common/components/form/ImageField";
import type { TournamentTeamValidatorType } from "@/features/tournaments/validators/tournamentTeamValidators";

/** A tournament team's name, location, bio and image, for a 12-column grid inside a `FormProvider`. */
export function TournamentTeamFields() {
  const { control, setValue } = useFormContext<TournamentTeamValidatorType>();

  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Team name"
            required
            maxLength={60}
            placeholder="e.g. Malabar Hill XI"
            error={fieldState.error?.message}
            className="md:col-span-6"
          />
        )}
      />
      <Controller
        control={control}
        name="address"
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Location"
            maxLength={200}
            placeholder="e.g. Malabar Hill, Mumbai"
            error={fieldState.error?.message}
            className="md:col-span-6"
          />
        )}
      />
      <Controller
        control={control}
        name="teamBio"
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Team bio & notes"
            maxLength={250}
            error={fieldState.error?.message}
            className="md:col-span-6"
          />
        )}
      />
      <Controller
        control={control}
        name="teamBanner"
        render={({ field, fieldState }) => (
          <ImageField
            {...field}
            label="Team image"
            hint="Upload image (PNG, JPG or WebP)"
            onChange={(file) => setValue("teamBanner", file, { shouldValidate: true })}
            error={fieldState.error?.message}
            className="md:col-span-6"
          />
        )}
      />
    </>
  );
}
