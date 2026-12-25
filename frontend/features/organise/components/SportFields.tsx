"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { SelectField, TextField } from "@/common/components/form/FormField";
import { CRICKET_FORMATS, FOOTBALL_VARIATIONS } from "@/features/organise/constants/organise";
import { FORMAT_LABELS } from "@/features/tournaments/constants/tournaments";
import { SPORT_LABELS } from "@/common/constants/sports";
import { labelOptions } from "@/common/constants/forms";
import { ExtraDetailsFields } from "./ExtraDetailsFields";
import { FieldPanel } from "./FieldPanel";
import type { SportDetailValidatorType } from "@/features/organise/validators/tournamentValidators";

type SportFieldsProps = {
  /** Teams already in the tournament play this sport, so it can't change. */
  sportLocked?: boolean;
};

/**
 * Sport, format and number of teams, for a 12-column grid inside a `FormProvider`.
 * Cricket and football also need match details. Any sport can have extra details.
 */
export function SportFields({ sportLocked }: SportFieldsProps) {
  const { control } = useFormContext<SportDetailValidatorType>();
  const sport = useWatch({ control, name: "sport" });

  return (
    <>
      {sportLocked ? (
        <div className="flex flex-col gap-1.5 md:col-span-4">
          <span className="type-label text-on-surface">Sport</span>
          <p className="py-2.5 type-body text-on-surface-variant">
            {SPORT_LABELS[sport]} (can&apos;t change once teams are in)
          </p>
        </div>
      ) : (
        <Controller
          control={control}
          name="sport"
          render={({ field, fieldState: { error } }) => (
            <SelectField
              {...field}
              value={field.value ?? ""}
              label="Sport"
              required
              placeholder="Choose a sport"
              options={labelOptions(SPORT_LABELS)}
              error={error?.message}
              className="md:col-span-4"
            />
          )}
        />
      )}
      <Controller
        control={control}
        name="format"
        render={({ field, fieldState: { error } }) => (
          <SelectField
            {...field}
            value={field.value ?? ""}
            label="Format"
            required
            placeholder="Choose a format"
            options={labelOptions(FORMAT_LABELS)}
            error={error?.message}
            className="md:col-span-4"
          />
        )}
      />
      <Controller
        control={control}
        name="totalTeams"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Number of teams"
            type="number"
            inputMode="numeric"
            min={2}
            mono
            required
            placeholder="8"
            error={error?.message}
            className="md:col-span-4"
          />
        )}
      />
      {(sport === "CRICKET" || sport === "FOOTBALL") && (
        <FieldPanel title={`${SPORT_LABELS[sport]} details`}>
          <div className="grid grid-cols-1 gap-gutter-md p-gutter-md md:grid-cols-12">
            {sport === "CRICKET" && (
              <>
                <Controller
                  control={control}
                  name="cricketFormate"
                  render={({ field, fieldState: { error } }) => (
                    <SelectField
                      {...field}
                      label="Cricket format"
                      required
                      placeholder="Choose a match type"
                      options={CRICKET_FORMATS}
                      error={error?.message}
                      className="md:col-span-6"
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="overs"
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      {...field}
                      label="Overs per innings"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      mono
                      required
                      placeholder="20"
                      error={error?.message}
                      className="md:col-span-6"
                    />
                  )}
                />
              </>
            )}
            {sport === "FOOTBALL" && (
              <>
                <Controller
                  control={control}
                  name="teamVariation"
                  render={({ field, fieldState: { error } }) => (
                    <SelectField
                      {...field}
                      label="Team variation"
                      required
                      placeholder="Choose a team size"
                      options={FOOTBALL_VARIATIONS}
                      error={error?.message}
                      className="md:col-span-6"
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="matchDuration"
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      {...field}
                      label="Match length (minutes)"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      mono
                      required
                      placeholder="90"
                      error={error?.message}
                      className="md:col-span-6"
                    />
                  )}
                />
              </>
            )}
          </div>
        </FieldPanel>
      )}
      <ExtraDetailsFields />
    </>
  );
}
