import { matchTotals } from "@/features/tournaments/services/footballScoring.service";
import type { MatchEventType, MatchType } from "@/features/tournaments/types/MatchApiTypes";

/** Goals, cards and substitutions of both teams. */
export function MatchTotals({ match, events }: { match: MatchType; events: MatchEventType[] }) {
  return (
    <dl className="flex flex-col gap-gutter-sm p-gutter-md">
      {matchTotals(match.score, events, match).map(([name, a, b]) => (
        <div key={name} className="flex items-center justify-between">
          <dt className="text-label-sm text-on-surface-variant">{name}</dt>
          <dd className="type-mono text-on-surface">
            {a} · {b}
          </dd>
        </div>
      ))}
    </dl>
  );
}
