"use client";

import { TextField } from "@/components/onboarding/FormField";
import { groupDigits, parseRupees } from "@/lib/auctions";

type MoneyFieldProps = Omit<React.ComponentProps<typeof TextField>, "type" | "inputMode" | "mono" | "defaultValue"> & {
  defaultValue?: number;
};

/** Whole rupees. Commas are added when leaving the field, so long amounts are easy to check. */
export function MoneyField({ defaultValue, ...props }: MoneyFieldProps) {
  return (
    <TextField
      {...props}
      mono
      inputMode="numeric"
      autoComplete="off"
      defaultValue={defaultValue === undefined ? undefined : groupDigits(defaultValue)}
      onBlur={(event) => {
        const amount = parseRupees(event.currentTarget.value);
        if (amount !== null) event.currentTarget.value = groupDigits(amount);
      }}
    />
  );
}
