"use client";

import { ChartColumn } from "lucide-react";
import { SectionCard } from "@/common/components/SectionCard";
import { matchTotals } from "@/features/tournaments/services/footballScoring.service";
import { TO_BE_DECIDED } from "@/features/tournaments/services/matches.service";
import { useLiveBoard } from "./LiveMatchProvider";

/** What the scorer recorded for both teams, as bars. */
export function TeamStats() {
  const { match, events } = useLiveBoard();

  return (
    <SectionCard
      tinted
      title="Team statistics"
      icon={ChartColumn}
      description={`${match.teamA?.name ?? TO_BE_DECIDED} vs ${match.teamB?.name ?? TO_BE_DECIDED}`}
    >
      <dl className="flex flex-col gap-gutter-md p-gutter-lg">
        {matchTotals(match.score, events, match).map(([name, a, b]) => (
          <div key={name} className="grid grid-cols-[1fr_auto_1fr] items-center gap-y-1.5">
            <dt className="order-2 text-label-sm text-on-surface-variant">{name}</dt>
            <dd className="order-1 type-mono text-primary">{a}</dd>
            <dd className="order-3 text-right type-mono text-on-surface">{b}</dd>
            <dd aria-hidden className="order-4 col-span-3 flex h-2.5 overflow-hidden rounded-full bg-surface-container">
              {a + b > 0 && (
                <>
                  <span className="bg-primary" style={{ width: `${(a / (a + b)) * 100}%` }} />
                  <span className="grow bg-secondary-container" />
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  );
}
