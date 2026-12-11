import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

/** The white, gold-bordered panel the sign-in card sits in. */
export function SignInCardShell({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "relative z-10 w-full max-w-110 rounded-xl border-2 border-secondary-container/70",
        "bg-surface-container-lowest text-on-surface shadow-sm p-gutter-xl flex flex-col gap-gutter-lg",
        className,
      )}
      {...props}
    />
  );
}
