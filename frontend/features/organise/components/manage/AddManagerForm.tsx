"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { addManagerAction } from "@/features/organise/actions";
import { SelectField, TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { PERMISSION_KEYS, PERMISSIONS } from "@/features/tournaments/constants/tournaments";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { addManagerValidator, type AddManagerValidatorType } from "@/features/organise/validators/tournamentValidators";

const PERMISSION_OPTIONS = PERMISSION_KEYS.map((value) => ({ value, label: PERMISSIONS[value].label }));

/** Gives someone access to the tournament by email. */
export function AddManagerForm({ slug }: { slug: string }) {
  const { pending, run } = useServerAction();
  const form = useForm<AddManagerValidatorType>({
    resolver: zodResolver(addManagerValidator),
    defaultValues: { email: "" },
  });
  const { control } = form;

  const onSubmit = (values: AddManagerValidatorType) =>
    run(() => addManagerAction(slug, values), {
      success: "Access given.",
      onSuccess: () => form.reset(),
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      aria-busy={pending}
      className="grid grid-cols-1 items-start gap-gutter-md p-gutter-lg md:grid-cols-[2fr_1fr_auto]"
    >
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState: { error } }) => (
          <TextField
            {...field}
            label="Email"
            type="email"
            required
            autoComplete="off"
            placeholder="name@example.com"
            hint="The Google account they use to sign in to Force Pulse."
            error={error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="permission"
        render={({ field, fieldState: { error } }) => (
          <SelectField
            {...field}
            value={field.value ?? ""}
            label="Access"
            required
            placeholder="Choose access"
            options={PERMISSION_OPTIONS}
            error={error?.message}
          />
        )}
      />
      {/* Lines the button up with the inputs, below their labels. */}
      <Button type="submit" disabled={pending} className="h-11 md:mt-6.5">
        <UserPlus aria-hidden />
        Give access
      </Button>
      <dl className="flex flex-col gap-gutter-xs text-label-sm text-on-surface-variant md:col-span-3">
        {PERMISSION_KEYS.map((key) => (
          <div key={key} className="flex gap-gutter-xs">
            <dt className="shrink-0 font-semibold text-on-surface">{PERMISSIONS[key].label}:</dt>
            <dd>{PERMISSIONS[key].description}</dd>
          </div>
        ))}
      </dl>
    </form>
  );
}
