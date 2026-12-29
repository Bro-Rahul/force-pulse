"use client";

import { useNow } from "@/features/tournaments/hooks/useNow";
import { readClock, type ClockType } from "@/features/tournaments/services/footballScoring.service";

/** The running match clock. */
export function MatchClock({ clock }: { clock: ClockType }) {
  const now = useNow();
  const time = now === null ? null : readClock(clock, now);

  return (
    <span role="timer" className="block font-mono text-headline-md tabular-nums text-on-primary">
      {time?.text ?? "--:--"}
      {!!time?.additionalMinute && <span className="ml-1 type-mono text-secondary-container">+{time.additionalMinute}</span>}
    </span>
  );
}
