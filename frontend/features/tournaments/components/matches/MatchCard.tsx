import { cn } from "@/common/lib/utils";
import { matchPhase, matchResult, matchTime } from "@/features/tournaments/services/matches.service";
import type { MatchType } from "@/features/tournaments/types/MatchApiTypes";

const BADGE = {
  live: { label: "Live", tone: "badge-success" },
  upcoming: { label: "Upcoming", tone: "badge-gold" },
  past: { label: "Past", tone: "badge-sport" },
};

/** One match: its stage, when and where, who plays, and who won. */
export function MatchCard({ match }: { match: MatchType }) {
  const phase = matchPhase(match);

  return (
    <article className="flex min-w-0 flex-col gap-gutter-sm rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <span className={cn("badge", BADGE[phase].tone)}>
          {BADGE[phase].label} · {match.fixtureName}
        </span>
        <span className="text-label-sm tabular-nums text-on-surface-variant">
          {[matchTime(match.startTime), match.venue].filter(Boolean).join(" · ")}
        </span>
      </div>
      <div className="flex items-center justify-between gap-gutter-md">
        <h3 className="flex min-w-0 flex-col type-title-md">
          {[match.teamA, match.teamB].map((team, index) => (
            <span
              key={team.id}
              className={cn(
                "wrap-break-word",
                match.winnerId !== null && match.winnerId !== team.id ? "text-on-surface-variant" : "text-on-surface",
              )}
            >
              {index > 0 && <span className="sr-only">versus </span>}
              {team.name}
            </span>
          ))}
        </h3>
        <p className="max-w-1/2 shrink-0 text-right type-label wrap-break-word text-primary">{matchResult(match)}</p>
      </div>
    </article>
  );
}
