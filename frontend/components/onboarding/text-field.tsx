"use client";

import type { ComponentProps } from "react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/common/ui/field";
import { Input } from "@/components/common/ui/input";

type TextFieldProps<T extends FieldValues> = Omit<
  ComponentProps<typeof Input>,
  "id" | "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "className"
> & {
  control: Control<T>;
  name: Path<T>;
  id: string;
  label: string;
  /** Help text under the field. Replaced by the error message while the field is invalid. */
  hint?: string;
  /** Classes for the Field wrapper, e.g. grid column spans. */
  className?: string;
};

/**
 * Label + Input + hint/inline error, bound to react-hook-form.
 * When invalid, the label and border turn red and the message is announced to screen readers.
 */
export function TextField<T extends FieldValues>({
  control,
  name,
  id,
  label,
  hint,
  className,
  ...inputProps
}: TextFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const invalid = fieldState.invalid;
        const messageId = `${id}-message`;
        return (
          <Field data-invalid={invalid || undefined} className={className}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Input
              {...inputProps}
              {...field}
              value={field.value ?? ""}
              id={id}
              aria-invalid={invalid || undefined}
              aria-describedby={invalid || hint ? messageId : undefined}
            />
            {invalid ? (
              <FieldError id={messageId} errors={[fieldState.error]} />
            ) : (
              hint && <FieldDescription id={messageId}>{hint}</FieldDescription>
            )}
          </Field>
        );
      }}
    />
  );
}
