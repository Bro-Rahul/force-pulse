"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CirclePlus } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { addSportsRoleAction } from "@/features/admin/actions";
import { SelectField, TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { NONE } from "@/common/constants/forms";
import { useServerAction } from "@/common/hooks/useServerAction";
import { showServerErrors } from "@/common/lib/formErrors";
import { nestedRoleOptions } from "@/common/services/sportsRoles.service";
import type { SportsRoleNode } from "@/common/types/SportsRolesTypes";
import { addSportsRoleValidator, type AddSportsRoleValidatorType } from "@/features/admin/validators/sportsRoleValidators";

export function AddSportsRoleForm({ tree }: { tree: SportsRoleNode[] }) {
  const { pending, run } = useServerAction();
  const form = useForm<AddSportsRoleValidatorType>({
    resolver: zodResolver(addSportsRoleValidator),
    defaultValues: { name: "", parentId: NONE },
  });

  const onSubmit = (values: AddSportsRoleValidatorType) =>
    run(() => addSportsRoleAction(values), {
      success: "Added.",
      // Keeps the parent, to add several roles in a row.
      onSuccess: () => form.reset({ ...values, name: "" }),
      onFailure: ({ errors }) => showServerErrors(form, errors),
    });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      aria-busy={pending}
      className="grid items-start gap-gutter-md p-gutter-lg md:grid-cols-[1fr_1fr_auto]"
    >
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState: { error } }) => (
          <TextField {...field} label="Name" required maxLength={100} error={error?.message} />
        )}
      />
      <Controller
        control={form.control}
        name="parentId"
        render={({ field, fieldState: { error } }) => (
          <SelectField
            {...field}
            label="Belongs to"
            placeholder="Choose"
            options={[{ value: NONE, label: "Nothing (it's a new sport)" }, ...nestedRoleOptions(tree)]}
            error={error?.message}
          />
        )}
      />
      {/* Lines the button up with the inputs, below their labels. */}
      <Button type="submit" disabled={pending} className="h-11 md:mt-6.5">
        <CirclePlus aria-hidden />
        Add
      </Button>
    </form>
  );
}
