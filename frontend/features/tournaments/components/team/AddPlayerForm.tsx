"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { SelectField, TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import type { SelectOption } from "@/common/types/FormTypes";
import { addLineUpPlayerAction } from "@/features/tournaments/actions";
import { lineUpPlayerValidator, type LineUpPlayerValidatorType } from "@/features/tournaments/validators/tournamentTeamValidators";

type AddPlayerFormProps = {
  slug: string;
  entryId: number;
  /** Playing roles to choose from. Without any, the form doesn't ask for one. */
  roles?: SelectOption[];
  button: string;
  success: string;
};

/** Adds a player to the tournament squad by name and number. They don't need an account. */
export function AddPlayerForm({ slug, entryId, roles = [], button, success }: AddPlayerFormProps) {
  const { pending, run } = useServerAction();
  const form = useForm<LineUpPlayerValidatorType>({
    resolver: zodResolver(lineUpPlayerValidator),
    defaultValues: { name: "", phoneNumber: "", roleId: "" },
  });
  const { control } = form;
  const hasRoles = roles.length > 0;

  const onSubmit = (values: LineUpPlayerValidatorType) =>
    run(() => addLineUpPlayerAction(slug, entryId, values), {
      success,
      onSuccess: () => form.reset(),
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      aria-busy={pending}
      className="grid grid-cols-1 items-start gap-gutter-md md:grid-cols-12"
    >
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Player name"
            required
            maxLength={100}
            autoComplete="off"
            placeholder="e.g. Devansh Mehta"
            error={fieldState.error?.message}
            className={hasRoles ? "md:col-span-4" : "md:col-span-5"}
          />
        )}
      />
      <Controller
        control={control}
        name="phoneNumber"
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Phone number"
            type="tel"
            mono
            required
            autoComplete="off"
            placeholder="e.g. +91 98112 44908"
            error={fieldState.error?.message}
            className={hasRoles ? "md:col-span-3" : "md:col-span-4"}
          />
        )}
      />
      {hasRoles && (
        <Controller
          control={control}
          name="roleId"
          render={({ field, fieldState }) => (
            <SelectField
              {...field}
              label="Tournament role"
              placeholder="No role yet"
              options={roles}
              error={fieldState.error?.message}
              className="md:col-span-3"
            />
          )}
        />
      )}
      <Button type="submit" disabled={pending} className={hasRoles ? "h-11 md:col-span-2 md:mt-6.5" : "h-11 md:col-span-3 md:mt-6.5"}>
        <UserPlus aria-hidden />
        {pending ? "Adding…" : button}
      </Button>
    </form>
  );
}
