import Link from "next/link";
import { ArrowLeft, ClipboardPen, Radio } from "lucide-react";
import { TeamLogo } from "@/common/components/TeamLogo";
import { ROUTES } from "@/common/constants/routes";
import { halfTimeScore, type ClockType } from "@/features/tournaments/services/footballScoring.service";
import { matchResult, TO_BE_DECIDED } from "@/features/tournaments/services/matches.service";
import type { MatchEventType, MatchType } from "@/features/tournaments/types/MatchApiTypes";
import { MatchClock } from "./MatchClock";

type ScorerHeaderProps = {
  match: MatchType;
  events: MatchEventType[];
  clock: ClockType | null;
  tournament: { name: string; slug: string };
  /** For viewers instead of the scorer. */
  watching?: boolean;
};

/** Green band of the Stitch "Football Match Scorer": both teams, their goals and the clock. */
export function ScorerHeader({ match, events, clock, tournament, watching }: ScorerHeaderProps) {
  const { score } = match;
  const halfTime = halfTimeScore(events, match.teamA?.id);
  const Icon = watching ? Radio : ClipboardPen;
  const shootout = score?.period === "PENALTY_SHOOTOUT";

  const team = (side: "teamA" | "teamB") => {
    const name = match[side]?.name ?? TO_BE_DECIDED;
    return (
      <div className="flex min-w-0 items-center justify-between gap-gutter-sm rounded-xl border border-inverse-primary/20 bg-primary-container p-gutter-md md:col-span-5">
        <div className="flex min-w-0 items-center gap-gutter-sm">
          <TeamLogo name={name} logo={match[side]?.banner ?? null} size="sm" />
          <span className="min-w-0 type-title-lg wrap-break-word text-on-primary-container">{name}</span>
        </div>
        <span className="shrink-0 type-headline-lg tabular-nums text-secondary-container">
          {score?.[side].goals ?? 0}
          {shootout && (
            <span className="ml-1 type-title-lg">
              ({score[side].shootoutGoals}
              <span className="sr-only"> in the shootout</span>)
            </span>
          )}
        </span>
      </div>
    );
  };

  return (
    <section aria-labelledby="scorer-heading" className="border-b border-primary-container bg-primary text-on-primary">
      <div className="page-container flex flex-col gap-gutter-md py-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <Link
            href={ROUTES.tournamentDetail(tournament.slug)}
            className="inline-flex items-center gap-1.5 text-label-sm text-secondary-container underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to matches
          </Link>
          <div className="flex min-w-0 flex-wrap items-center gap-gutter-sm">
            <span className="badge badge-success gap-1.5">
              <Icon className="size-3.5" aria-hidden />
              {matchResult(match)}
            </span>
            <span className="badge badge-gold min-w-0 wrap-break-word">
              {tournament.name} · {match.fixtureName}
            </span>
          </div>
        </div>
        <h1 id="scorer-heading" className="sr-only">
          {watching ? "Watch" : "Score"} {match.teamA?.name ?? TO_BE_DECIDED} versus {match.teamB?.name ?? TO_BE_DECIDED}
        </h1>
        <div className="grid grid-cols-1 items-center gap-gutter-md md:grid-cols-12">
          {team("teamA")}
          <div className="text-center md:col-span-2">
            {clock ? <MatchClock clock={clock} /> : <span className="type-title-md">{matchResult(match)}</span>}
            {halfTime && <span className="block text-label-sm tabular-nums text-on-primary/80">Half time: {halfTime}</span>}
          </div>
          {team("teamB")}
        </div>
      </div>
    </section>
  );
}
