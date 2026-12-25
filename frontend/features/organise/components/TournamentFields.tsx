"use client";

import { Controller, useFormContext } from "react-hook-form";
import { TextAreaField, TextField } from "@/common/components/form/FormField";
import { ImageField } from "@/common/components/form/ImageField";
import type { EditTournamentValidatorType } from "@/features/organise/validators/tournamentValidators";

type TournamentImageFieldProps = { name: "bannerImage" | "logoImage"; label: string; hint: string };

/** Banner or logo picker, for a 12-column grid inside a `FormProvider`. */
export function TournamentImageField({ name, label, hint }: TournamentImageFieldProps) {
  const { control, setValue } = useFormContext<EditTournamentValidatorType>();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { error } }) => (
        <ImageField
          {...field}
          label={label}
          hint={hint}
          onChange={(file) => setValue(name, file, { shouldValidate: true })}
          error={error?.message}
        />
      )}
    />
  );
}

type TournamentFieldsProps = {
  /** Earliest date the pickers offer, "yyyy-mm-dd". */
  minDate?: string;
  /** Half-width field next to the name. */
  besideName?: React.ReactNode;
  /** Banner and logo pickers. */
  images: React.ReactNode;
};

/** The details shared by the create and edit forms, for a 12-column grid inside a `FormProvider`. */
export function TournamentFields({ minDate, besideName, images }: TournamentFieldsProps) {
  const { control } = useFormContext<EditTournamentValidatorType>();

  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Tournament name"
            required
            maxLength={100}
            placeholder="e.g. Mumbai Monsoon Cup 2027"
            error={error?.message}
            className={besideName ? "md:col-span-6" : "md:col-span-12"}
          />
        )}
      />
      {besideName}
      <Controller
        control={control}
        name="description"
        render={({ field, fieldState: { error } }) => (
          <TextAreaField
            {...field}
            label="Description"
            rows={3}
            placeholder="Who is it for, and what makes it worth entering?"
            error={error?.message}
            className="md:col-span-12"
          />
        )}
      />
      {images}
      <Controller
        control={control}
        name="startDate"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Start date"
            type="date"
            mono
            required
            min={minDate}
            error={error?.message}
            className="md:col-span-6 xl:col-span-3"
          />
        )}
      />
      <Controller
        control={control}
        name="endDate"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="End date"
            type="date"
            mono
            required
            min={minDate}
            error={error?.message}
            className="md:col-span-6 xl:col-span-3"
          />
        )}
      />
      <Controller
        control={control}
        name="city"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="City"
            required
            maxLength={255}
            placeholder="e.g. Mumbai"
            error={error?.message}
            className="md:col-span-6 xl:col-span-3"
          />
        )}
      />
      <Controller
        control={control}
        name="venue"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Venue"
            required
            maxLength={255}
            placeholder="e.g. Shivaji Park"
            error={error?.message}
            className="md:col-span-6 xl:col-span-3"
          />
        )}
      />
      <Controller
        control={control}
        name="gameRules"
        render={({ field, fieldState: { error } }) => (
          <TextAreaField
            {...field}
            label="Game rules"
            rows={4}
            placeholder="Match length, tie-breaks, equipment…"
            error={error?.message}
            className="md:col-span-6"
          />
        )}
      />
      <Controller
        control={control}
        name="termsAndConditions"
        render={({ field, fieldState: { error } }) => (
          <TextAreaField
            {...field}
            label="Terms and conditions"
            rows={4}
            placeholder="Entry fees, refunds, code of conduct…"
            error={error?.message}
            className="md:col-span-6"
          />
        )}
      />
    </>
  );
}
