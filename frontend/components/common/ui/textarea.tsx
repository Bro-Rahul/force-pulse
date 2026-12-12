// shadcn/ui Textarea (base-nova), restyled to Force Pulse via the `field` utility.
import * as React from "react"
import { cn } from "@/utils/cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn("field field-textarea", className)}
      {...props}
    />
  )
}

export { Textarea }
