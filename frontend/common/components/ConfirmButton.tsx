"use client";

import { useState } from "react";
import { Button } from "@/common/components/ui/button";

type ConfirmButtonProps = {
  /** What the first click is for; an icon button also needs `label`. */
  children: React.ReactNode;
  label?: string;
  size?: React.ComponentProps<typeof Button>["size"];
  variant?: React.ComponentProps<typeof Button>["variant"];
  /** For the first button. */
  className?: string;
  confirmText: string;
  pending: boolean;
  onConfirm: () => void;
};

/** Asks for a second click before doing something that can't be undone. */
export function ConfirmButton({
  children,
  label,
  size,
  variant = "destructive",
  className,
  confirmText,
  pending,
  onConfirm,
}: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <Button type="button" variant={variant} size={size} aria-label={label} title={label} className={className} onClick={() => setAsking(true)}>
        {children}
      </Button>
    );
  }
  return (
    <span className="inline-flex flex-wrap justify-end gap-gutter-sm">
      <Button type="button" variant="outline" disabled={pending} onClick={() => setAsking(false)}>
        Cancel
      </Button>
      <Button
        type="button"
        variant="destructive"
        autoFocus
        disabled={pending}
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        {confirmText}
      </Button>
    </span>
  );
}
