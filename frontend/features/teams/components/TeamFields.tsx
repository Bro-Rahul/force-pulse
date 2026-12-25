"use client";

import { Controller, useFormContext } from "react-hook-form";
import { SelectField, TextField } from "@/common/components/form/FormField";
import { ImageField } from "@/common/components/form/ImageField";
import { labelOptions } from "@/common/constants/forms";
import { SPORT_LABELS } from "@/common/constants/sports";
import type { TeamDetailType } from "@/features/teams/types/TeamApiTypes";
import type { TeamValidatorType } from "@/features/teams/validators/teamValidators";

/**
 * Name, ground, sport, bio and banner, for a 12-column grid inside a `FormProvider`. When creating, the last row
 * leaves room for the submit button. A team's sport can't change once it's set, so then it isn't shown.
 */
export function TeamFields({ team }: { team?: TeamDetailType }) {
  const { control, setValue } = useFormContext<TeamValidatorType>();

  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Team name"
            required
            maxLength={60}
            placeholder="e.g. Bandra Coastal XI"
            error={error?.message}
            className={team ? "md:col-span-6" : "md:col-span-6 lg:col-span-5"}
          />
        )}
      />
      <Controller
        control={control}
        name="address"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="City / home ground"
            maxLength={200}
            placeholder="e.g. Mumbai · Shivaji Park"
            error={error?.message}
            className={team ? "md:col-span-6" : "md:col-span-6 lg:col-span-4"}
          />
        )}
      />
      {!team?.sport && (
        <Controller
          control={control}
          name="sport"
          render={({ field, fieldState: { error } }) => (
            <SelectField
              {...field}
              value={field.value ?? ""}
              label="Primary sport"
              required
              placeholder="Choose a sport"
              options={labelOptions(SPORT_LABELS)}
              error={error?.message}
              className={team ? "md:col-span-12" : "md:col-span-6 lg:col-span-3"}
            />
          )}
        />
      )}
      <Controller
        control={control}
        name="teamBio"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Team bio & notes"
            maxLength={250}
            placeholder="Open club squad for weekend T20 leagues, 7v7 turf cups, and inter-club badminton."
            error={error?.message}
            className={team ? "md:col-span-12" : "md:col-span-6"}
          />
        )}
      />
      <Controller
        control={control}
        name="teamBanner"
        render={({ field, fieldState: { error } }) => (
          <ImageField
            {...field}
            label={team ? "New team banner image" : "Team banner image"}
            hint="Upload banner (PNG, JPG · 16:9)"
            onChange={(file) => setValue("teamBanner", file, { shouldValidate: true })}
            error={error?.message}
            className={team ? undefined : "md:col-span-6 lg:col-span-4"}
          />
        )}
      />
    </>
  );
}
