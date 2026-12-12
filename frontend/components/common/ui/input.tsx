// shadcn/ui Input (base-nova), restyled to Force Pulse: the look comes from the
// `field` utility in app/globals.css, which reads the --field-* CSS variables.
import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@/utils/cn"

/** Input types that read best in Source Code Pro with even-width digits. */
const MONO_TYPES = new Set(["number", "date", "datetime-local", "time", "month", "week", "tel"])

type InputProps = React.ComponentProps<"input"> & {
  /** Monospace digits. On by default for number, date, time and tel; set it for e.g. a pincode typed as text. */
  mono?: boolean
}

function Input({ className, type = "text", mono, ...props }: InputProps) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "field",
        (mono ?? MONO_TYPES.has(type)) && "field-mono",
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:font-label file:text-label-lg file:text-on-surface",
        className
      )}
      {...props}
    />
  )
}

export { Input }
