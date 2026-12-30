"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { SelectField, TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import type { ActionResult } from "@/common/types/ActionTypes";
import type { SelectOption } from "@/common/types/FormTypes";
import { matchValidator, type MatchValidatorType } from "@/features/tournaments/validators/fixtureValidators";

type MatchFieldsProps = {
  values: MatchValidatorType;
  teams: SelectOption[];
  /** Places that the winner of an earlier match gets, so their team can't be chosen. */
  decided?: { teamAId: boolean; teamBId: boolean };
  /** The tournament's first and last day, e.g. "2027-01-15". */
  firstDay?: string;
  lastDay?: string;
  /** A Server Action with the round or match bound. */
  action: (values: MatchValidatorType) => Promise<ActionResult>;
  success: string;
};

/** A button that opens the form to add or change a match. */
export function MatchForm({ children, ...fields }: MatchFieldsProps & { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  if (open) return <MatchFields {...fields} onClose={() => setOpen(false)} />;
  return (
    <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
      {children}
    </Button>
  );
}

const PLACES = [
  { name: "teamAId", label: "Team A" },
  { name: "teamBId", label: "Team B" },
] as const;

function MatchFields({
  values,
  teams,
  decided,
  firstDay,
  lastDay,
  action,
  success,
  onClose,
}: MatchFieldsProps & { onClose: () => void }) {
  const { pending, run } = useServerAction();
  const form = useForm<MatchValidatorType>({ resolver: zodResolver(matchValidator), defaultValues: values });
  const { control } = form;
  // Only a knockout place can be decided later.
  const options = values.stage === "KNOCKOUT" ? [{ value: "none", label: "To be decided" }, ...teams] : teams;

  const onSubmit = (next: MatchValidatorType) =>
    run(() => action(next), {
      success,
      onSuccess: onClose,
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      aria-busy={pending}
      className="grid w-full grid-cols-1 items-start gap-gutter-md sm:grid-cols-2"
    >
      {PLACES.map(({ name, label }) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field, fieldState }) => (
            // Not the field's own `disabled`, which would leave the team out of the values.
            <SelectField
              {...field}
              label={decided?.[name] ? `${label} (winner of an earlier match)` : label}
              placeholder="Choose a team"
              options={options}
              disabled={decided?.[name]}
              error={fieldState.error?.message}
            />
          )}
        />
      ))}
      <Controller
        control={control}
        name="startTime"
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Date and time"
            type="datetime-local"
            mono
            min={firstDay && `${firstDay}T00:00`}
            max={lastDay && `${lastDay}T23:59`}
            hint="Leave empty until it's decided"
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="venue"
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Venue"
            maxLength={255}
            hint="Leave empty for the tournament's venue"
            error={fieldState.error?.message}
          />
        )}
      />
      <div className="flex flex-wrap gap-gutter-sm sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save match"}
        </Button>
        <Button type="button" variant="ghost" disabled={pending} onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
