"use client";

import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { TextField } from "@/common/components/form/FormField";
import { Button } from "@/common/components/ui/button";
import { useServerAction } from "@/common/hooks/useServerAction";
import { setMatchTimeAction } from "@/features/tournaments/actions";

type MatchTimeEditorProps = {
  matchId: number;
  /** Local date-time, or null until it's decided. */
  startTime: string | null;
  /** The tournament's first and last day, e.g. "2027-01-15". */
  firstDay?: string;
  lastDay?: string;
};

/** Lets an editor set, change or clear when a match is played. It only informs the teams; a match can start any time. */
export function MatchTimeEditor({ matchId, startTime, firstDay, lastDay }: MatchTimeEditorProps) {
  const saved = startTime?.slice(0, 16) ?? "";
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(saved);
  const [error, setError] = useState<string>();
  const { pending, run } = useServerAction();

  if (!open) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          setValue(saved);
          setError(undefined);
          setOpen(true);
        }}
      >
        <CalendarClock aria-hidden />
        {startTime ? "Change time" : "Set time"}
      </Button>
    );
  }

  const save = (next: string | null) =>
    run(() => setMatchTimeAction(matchId, next), {
      success: next ? "Match time saved." : "Match time cleared.",
      onSuccess: () => setOpen(false),
      onFailure: ({ message }) => setError(message),
    });

  function onSubmit(event: React.SubmitEvent) {
    event.preventDefault();
    if (value) save(value);
    else setError("Choose a date and a time");
  }

  return (
    <form noValidate onSubmit={onSubmit} aria-busy={pending} className="flex w-full flex-col gap-gutter-sm">
      <TextField
        label="Match date and time"
        type="datetime-local"
        mono
        value={value}
        min={firstDay && `${firstDay}T00:00`}
        max={lastDay && `${lastDay}T23:59`}
        onChange={(event) => {
          setValue(event.target.value);
          setError(undefined);
        }}
        error={error}
      />
      <div className="flex flex-wrap gap-gutter-sm">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save time"}
        </Button>
        {startTime && (
          <Button type="button" variant="outline" disabled={pending} onClick={() => save(null)}>
            Clear time
          </Button>
        )}
        <Button type="button" variant="ghost" disabled={pending} onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
