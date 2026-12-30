"use client";

import { useState } from "react";
import { TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import type { ActionResult } from "@/common/types/ActionTypes";

type RoundNameFormProps = {
  /** The button that opens the form. */
  children: React.ReactNode;
  /** The round's name now, or nothing for a new one. */
  name?: string;
  /** A Server Action with everything but the name bound. */
  action: (name: string) => Promise<ActionResult>;
  success: string;
};

/** Asks for a round's name, to add or rename one. */
export function RoundNameForm({ children, name = "", action, success }: RoundNameFormProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(name);
  const [error, setError] = useState<string>();
  const { pending, run } = useServerAction();

  if (!open) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          setValue(name);
          setError(undefined);
          setOpen(true);
        }}
      >
        {children}
      </Button>
    );
  }

  function onSubmit(event: React.SubmitEvent) {
    event.preventDefault();
    run(() => action(value), {
      success,
      onSuccess: () => setOpen(false),
      onFailure: ({ message }) => setError(message),
    });
  }

  return (
    <form noValidate onSubmit={onSubmit} aria-busy={pending} className="flex w-full flex-col gap-gutter-sm">
      <TextField
        label="Round name"
        required
        maxLength={100}
        autoFocus
        autoComplete="off"
        placeholder="e.g. Matchday 1 or Semi-finals"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setError(undefined);
        }}
        error={error}
      />
      <div className="flex flex-wrap gap-gutter-sm">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save round"}
        </Button>
        <Button type="button" variant="ghost" disabled={pending} onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
