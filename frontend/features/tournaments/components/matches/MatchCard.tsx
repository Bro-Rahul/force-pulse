import Link from "next/link";
import { ClipboardPen, Radio } from "lucide-react";
import { buttonVariants } from "@/common/components/ui/button";
import { cn } from "@/common/lib/utils";
import { matchPhase, matchResult, matchTime, TO_BE_DECIDED } from "@/features/tournaments/services/matches.service";
import type { MatchType } from "@/features/tournaments/types/MatchApiTypes";
import { GoLiveButton } from "./GoLiveButton";

const BADGE = {
  live: { label: "Live", tone: "badge-success" },
  upcoming: { label: "Upcoming", tone: "badge-gold" },
  past: { label: "Past", tone: "badge-sport" },
};

type MatchCardProps = {
  match: MatchType;
  /** The scorer screen, for those who may use it. */
  scoreHref?: string;
  /** Its live scoreboard, for everyone. Shown while the match is live. */
  watchHref?: string;
  /** Whether a scheduled match can go live, which needs a live tournament. */
  canGoLive?: boolean;
  /** Changes its time, for editors. */
  timeEditor?: React.ReactNode;
  /** Changes or deletes it, for editors. */
  editControls?: React.ReactNode;
};

/** One match: its stage, when and where, who plays, the score, and who won. */
export function MatchCard({ match, scoreHref, watchHref, canGoLive, timeEditor, editControls }: MatchCardProps) {
  const phase = matchPhase(match);
  const { score } = match;
  const shootout = score?.period === "PENALTY_SHOOTOUT";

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
      <h3 className="flex flex-col gap-gutter-xs type-title-md">
        {([
          [match.teamA, score?.teamA],
          [match.teamB, score?.teamB],
        ] as const).map(([team, side], index) => (
          <span
            key={index}
            className={cn(
              "flex items-center justify-between gap-gutter-md",
              !team || (match.winnerId !== null && match.winnerId !== team.id) ? "text-on-surface-variant" : "text-on-surface",
            )}
          >
            <span className="min-w-0 wrap-break-word">
              {index > 0 && <span className="sr-only">versus </span>}
              {team?.name ?? TO_BE_DECIDED}
            </span>
            {side && (
              <span className="shrink-0 font-mono text-title-lg tabular-nums">
                {side.goals}
                {shootout && (
                  <span className="ml-1 type-mono">
                    ({side.shootoutGoals}
                    <span className="sr-only"> in the shootout</span>)
                  </span>
                )}
              </span>
            )}
          </span>
        ))}
      </h3>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-gutter-sm">
        <p className="min-w-0 type-label wrap-break-word text-primary">{matchResult(match)}</p>
        <div className="flex max-w-full flex-wrap items-center gap-gutter-sm has-[form]:w-full">
          {timeEditor}
          {editControls}
          {watchHref && match.status === "LIVE" && (
            <Link href={watchHref} className={buttonVariants({ size: "sm" })}>
              <Radio aria-hidden />
              Watch live
            </Link>
          )}
          {scoreHref &&
            (canGoLive && match.status === "SCHEDULED" ? (
              <GoLiveButton matchId={match.id} scoreHref={scoreHref} />
            ) : (
              <Link href={scoreHref} className={buttonVariants({ variant: "outline", size: "sm" })}>
                <ClipboardPen aria-hidden />
                {phase === "past" ? "Open scorer" : "Score match"}
              </Link>
            ))}
        </div>
      </div>
    </article>
  );
}
