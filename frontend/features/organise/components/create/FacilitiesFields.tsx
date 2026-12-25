"use client";

import { Controller, useFormContext } from "react-hook-form";
import { FieldError, TextField } from "@/common/components/form/FormField";
import { TOURNAMENT_FACILITIES } from "@/features/organise/constants/organise";
import type { CreateTournamentValidatorType } from "@/features/organise/validators/tournamentValidators";

/** Services to request from Force, as checkbox cards, and a line for anything else. */
export function FacilitiesFields() {
  const { control } = useFormContext<CreateTournamentValidatorType>();

  return (
    <>
      <Controller
        control={control}
        name="facilities"
        render={({ field: { value: picked, onChange, onBlur }, fieldState: { error } }) => (
          <fieldset className="md:col-span-12">
            <legend className="sr-only">Facilities</legend>
            <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
              {TOURNAMENT_FACILITIES.map(({ name, description }) => {
                const checked = picked.includes(name);
                return (
                  <label
                    key={name}
                    className="flex cursor-pointer items-start gap-gutter-sm rounded-lg border border-outline-variant bg-surface-container-low p-gutter-md transition-state hover:border-primary has-checked:border-primary/40 has-focus-visible:outline-2 has-focus-visible:outline-primary"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onBlur={onBlur}
                      onChange={() => onChange(checked ? picked.filter((item) => item !== name) : [...picked, name])}
                      className="mt-0.5 size-5 shrink-0 accent-primary outline-none"
                    />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="type-title-md text-on-surface">{name}</span>
                      <span className="text-label-sm text-on-surface-variant">{description}</span>
                    </span>
                    {/* The checkbox already says this to screen readers. */}
                    <span
                      aria-hidden
                      className={`shrink-0 rounded-sm px-2 py-0.5 text-label-sm ${checked ? "bg-success text-on-success" : "bg-surface-variant text-on-surface-variant"}`}
                    >
                      {checked ? "Requested" : "Optional"}
                    </span>
                  </label>
                );
              })}
            </div>
            <FieldError error={error?.message} />
          </fieldset>
        )}
      />
      <Controller
        control={control}
        name="facilityNotes"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Additional requests (venue, floodlights, equipment)"
            maxLength={500}
            placeholder="e.g. Floodlight backup for evening knockouts"
            error={error?.message}
            className="md:col-span-12"
          />
        )}
      />
    </>
  );
}
