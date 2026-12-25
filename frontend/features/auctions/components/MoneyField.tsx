"use client";

import { TextField } from "@/common/components/form/FormField";
import { groupDigits, parseRupees } from "@/common/services/money.service";

type MoneyFieldProps = Omit<
  React.ComponentProps<typeof TextField>,
  "type" | "inputMode" | "mono" | "defaultValue" | "value" | "onChange" | "onBlur"
> & {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
};

/** Whole rupees, for a `Controller`. Commas are added when leaving the field, so long amounts are easy to check. */
export function MoneyField({ value, onChange, onBlur, ...props }: MoneyFieldProps) {
  return (
    <TextField
      {...props}
      mono
      inputMode="numeric"
      autoComplete="off"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={() => {
        const amount = parseRupees(value);
        if (amount !== null && groupDigits(amount) !== value) onChange(groupDigits(amount));
        onBlur?.();
      }}
    />
  );
}
