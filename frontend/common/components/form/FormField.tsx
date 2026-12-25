import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/common/lib/utils";
import type { SelectOption } from "@/common/types/FormTypes";

const controlClass =
  "w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-body-md text-on-surface transition-state placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-2 focus:outline-primary/20";

type FieldProps = {
  label: string;
  hint?: string;
  /** Monospace + tabular figures (dates, pincodes, phone numbers). */
  mono?: boolean;
  /** Validation message; marks the control invalid and is announced with it. */
  error?: string;
  className?: string;
};

/** A field's validation message. The fields below show their own; use it directly for anything else. */
export function FieldError({ id, error }: { id?: string; error?: string }) {
  if (!error) return null;
  return (
    <span id={id && `${id}-error`} role="alert" className="text-label-sm text-error">
      {error}
    </span>
  );
}

function describedBy(id: string, hint?: string, error?: string) {
  const ids = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

export function TextField({
  label,
  hint,
  mono,
  error,
  className,
  ...inputProps
}: FieldProps & Omit<React.ComponentProps<"input">, "className">) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="type-label text-on-surface">
        {label}
        {inputProps.required && " *"}
      </label>
      <input
        id={id}
        aria-describedby={describedBy(id, hint, error)}
        aria-invalid={error ? true : undefined}
        className={cn(controlClass, mono && "font-mono text-mono-md tabular-nums", error && "border-error")}
        {...inputProps}
      />
      {hint && (
        <span id={`${id}-hint`} className="text-label-sm text-on-surface-variant">
          {hint}
        </span>
      )}
      <FieldError id={id} error={error} />
    </div>
  );
}

export function TextAreaField({
  label,
  error,
  className,
  ...textareaProps
}: Omit<FieldProps, "mono" | "hint"> & Omit<React.ComponentProps<"textarea">, "className">) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="type-label text-on-surface">
        {label}
        {textareaProps.required && " *"}
      </label>
      <textarea
        id={id}
        aria-describedby={describedBy(id, undefined, error)}
        aria-invalid={error ? true : undefined}
        className={cn(controlClass, "resize-y", error && "border-error")}
        {...textareaProps}
      />
      <FieldError id={id} error={error} />
    </div>
  );
}

export function SelectField({
  label,
  placeholder,
  options,
  error,
  className,
  ...selectProps
}: Omit<FieldProps, "mono" | "hint"> & {
  placeholder: string;
  /** Plain strings, or a label to show for each value. */
  options: readonly (string | SelectOption)[];
} & Omit<React.ComponentProps<"select">, "className">) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="type-label text-on-surface">
        {label}
        {selectProps.required && " *"}
      </label>
      <div className="relative">
        <select
          id={id}
          // Uncontrolled selects start on the placeholder; controlled ones (value passed) must not also get defaultValue.
          defaultValue={selectProps.value === undefined ? "" : undefined}
          aria-describedby={describedBy(id, undefined, error)}
          aria-invalid={error ? true : undefined}
          className={cn(controlClass, "appearance-none pr-10", error && "border-error")}
          {...selectProps}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => {
            const { value, label: text } = typeof option === "string" ? { value: option, label: option } : option;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-on-surface-variant"
          aria-hidden
        />
      </div>
      <FieldError id={id} error={error} />
    </div>
  );
}
