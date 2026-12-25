import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import type { FieldErrors } from "@/common/types/ActionTypes";

/** Shows a Server Action's field messages on a react-hook-form form. Names the form doesn't have are skipped. */
export function showServerErrors<T extends FieldValues>(
  { getValues, setError }: Pick<UseFormReturn<T>, "getValues" | "setError">,
  errors: FieldErrors = {},
) {
  const values = getValues();
  for (const [name, message] of Object.entries(errors)) {
    if (name.split(".")[0]! in values) setError(name as Path<T>, { type: "server", message });
  }
}
