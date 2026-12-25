"use client";

import { Plus, Trash2 } from "lucide-react";
import { Controller, useFieldArray, useFormContext, useFormState } from "react-hook-form";
import { FieldError, TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { MAX_EXTRA_DETAILS } from "@/features/organise/constants/organise";
import type { SportDetailValidatorType } from "@/features/organise/validators/tournamentValidators";
import { FieldPanel } from "./FieldPanel";

/** Name and value rows for anything the other fields don't cover, inside a `FormProvider`. */
export function ExtraDetailsFields() {
  const { control } = useFormContext<SportDetailValidatorType>();
  const { fields, append, remove } = useFieldArray({ control, name: "extraDetails" });
  const { errors } = useFormState({ control, name: "extraDetails" });

  return (
    <FieldPanel
      title="Additional details"
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={fields.length >= MAX_EXTRA_DETAILS}
          onClick={() => append({ key: "", value: "" })}
        >
          <Plus aria-hidden />
          Add field
        </Button>
      }
    >
      <div className="flex flex-col gap-gutter-md p-gutter-md">
        {fields.length === 0 && (
          <p className="type-body text-on-surface-variant">
            Add anything else teams should know, like a squad size limit or tie-breaker.
          </p>
        )}
        {fields.map((row, index) => (
          <div key={row.id} className="flex items-start gap-gutter-sm">
            <div className="grid min-w-0 flex-1 grid-cols-1 gap-gutter-sm sm:grid-cols-[5fr_6fr]">
              <Controller
                control={control}
                name={`extraDetails.${index}.key`}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    {...field}
                    label={`Detail ${index + 1}`}
                    maxLength={60}
                    placeholder="e.g. Squad size limit"
                    error={error?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name={`extraDetails.${index}.value`}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    {...field}
                    label="Value"
                    maxLength={200}
                    placeholder="e.g. 15 players"
                    error={error?.message}
                  />
                )}
              />
            </div>
            {/* Lines up with the inputs, below their labels. */}
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="mt-7"
              aria-label={`Remove detail ${index + 1}`}
              onClick={() => remove(index)}
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
        ))}
        <FieldError error={errors.extraDetails?.root?.message ?? errors.extraDetails?.message} />
      </div>
    </FieldPanel>
  );
}
