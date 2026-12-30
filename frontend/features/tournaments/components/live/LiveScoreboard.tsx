"use client";

import Link from "next/link";
import { ArrowLeft, Radio } from "lucide-react";
import { TeamLogo } from "@/common/components/TeamLogo";
import { ROUTES } from "@/common/constants/routes";
import { cn } from "@/common/lib/utils";
import { MatchClock } from "@/features/tournaments/components/scorer/MatchClock";
import { halfTimeScore, matchClock, matchTotals } from "@/features/tournaments/services/footballScoring.service";
import { goalScorers, SIDE_LABELS } from "@/features/tournaments/services/liveBoard.service";
import { matchResult, TO_BE_DECIDED } from "@/features/tournaments/services/matches.service";
import { matchFormat } from "@/features/tournaments/services/tournaments.service";
import { useLiveBoard } from "./LiveMatchProvider";

const CARDS: Record<string, string> = { "Yellow cards": "bg-secondary-container", "Red cards": "bg-error" };

/** Green band of the Stitch "Football Live Scoring Board". `scorerLink` is for those who may score. */
export function LiveScoreboard({ scorerLink }: { scorerLink: React.ReactNode }) {
  const { match, events, rows, connection, tournament } = useLiveBoard();
  const { score, status } = match;
  const clock = status === "LIVE" ? matchClock(score, events, tournament.sportDetail) : null;
  const halfTime = halfTimeScore(events, match.teamA?.id);
  const shootout = score?.period === "PENALTY_SHOOTOUT";
  const nameOf = (side: "teamA" | "teamB") => match[side]?.name ?? TO_BE_DECIDED;
  const totals = matchTotals(score, events, match).filter(([name]) => name !== "Goals");
  const [latest] = rows;

  const team = (side: "teamA" | "teamB") => {
    const scorers = goalScorers(rows, side);
    return (
      <div
        className={cn(
          "flex min-w-0 flex-col justify-between gap-gutter-sm rounded-xl border p-gutter-md md:col-span-5 md:p-gutter-lg",
          side === "teamA"
            ? "border-inverse-primary/25 bg-primary-container"
            : "border-inverse-primary/15 bg-primary-container/60",
        )}
      >
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex min-w-0 items-center gap-gutter-md">
            <TeamLogo name={nameOf(side)} logo={match[side]?.banner ?? null} />
            <div className="min-w-0">
              <span
                className={cn("block text-label-sm", side === "teamA" ? "text-secondary-container" : "text-on-primary-container/80")}
              >
                {SIDE_LABELS[side]}
              </span>
              <h2 className="type-title-lg wrap-break-word">{nameOf(side)}</h2>
            </div>
          </div>
          <span className="shrink-0 type-headline-lg tabular-nums">
            {score?.[side].goals ?? 0}
            {shootout && (
              <span className="ml-1 type-title-lg text-secondary-container">
                ({score[side].shootoutGoals}
                <span className="sr-only"> in the shootout</span>)
              </span>
            )}
          </span>
        </div>
        {scorers.length > 0 && (
          <ul
            aria-label={`${nameOf(side)} goals`}
            className="flex flex-wrap gap-x-gutter-md gap-y-1 border-t border-inverse-primary/15 pt-gutter-sm text-label-sm text-on-primary-container/80"
          >
            {scorers.map((scorer) => (
              <li key={scorer}>{scorer}</li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <section
      aria-labelledby="match-heading"
      className="border-b border-primary-container bg-primary text-on-primary dark:bg-surface-container-low dark:text-on-surface"
    >
      <div className="page-container flex flex-col gap-gutter-lg py-gutter-xl">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <Link
            href={ROUTES.tournamentDetail(tournament.slug)}
            className="inline-flex items-center gap-1.5 text-label-sm text-secondary-container underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to matches
          </Link>
          <div className="flex min-w-0 flex-wrap items-center gap-gutter-sm">
            {connection === "gone" ? (
              <span className="badge badge-error">No longer available</span>
            ) : (
              connection === "connecting" && status === "LIVE" && <span className="badge badge-sport">Connecting…</span>
            )}
            <span className="badge badge-success gap-1.5 py-1">
              {status === "LIVE" && <Radio className="size-3.5" aria-hidden />}
              {status === "LIVE" && "LIVE · "}
              {matchResult(match)}
            </span>
            <span className="badge badge-gold min-w-0 py-1 wrap-break-word">{match.fixtureName} · Football</span>
            {scorerLink}
          </div>
        </div>
        <div>
          <h1 id="match-heading" className="type-headline-lg wrap-break-word">
            {nameOf("teamA")} vs {nameOf("teamB")}
          </h1>
          <p className="type-body text-on-primary/80 dark:text-on-surface-variant">
            {[tournament.name, match.venue ?? tournament.venue, matchFormat(tournament.sportDetail)]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <div className="grid grid-cols-1 items-stretch gap-gutter-md text-on-primary-container md:grid-cols-12">
          {team("teamA")}
          <div className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-inverse-primary/15 bg-primary-container/50 p-gutter-md text-center md:col-span-2">
            {clock ? (
              <>
                <span className="text-label-sm text-on-primary-container/80">Match clock</span>
                <MatchClock clock={clock} />
              </>
            ) : (
              <span className="type-title-md text-secondary-container">{matchResult(match)}</span>
            )}
            {halfTime && <span className="type-mono text-on-primary-container/80">HT: {halfTime}</span>}
          </div>
          {team("teamB")}
        </div>
        <dl className="flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-sm border-t border-inverse-primary/20 pt-gutter-md">
          {totals.map(([name, a, b]) => (
            <div key={name} className="flex items-center gap-gutter-sm">
              <dt className="flex items-center gap-1.5 text-label-sm text-on-primary/80 dark:text-on-surface-variant">
                {CARDS[name] && <span className={cn("h-3.5 w-2.5 rounded-sm", CARDS[name])} aria-hidden />}
                {name}
              </dt>
              <dd className="type-mono">
                {a} · {b}
              </dd>
            </div>
          ))}
        </dl>
        <p role="status" className="sr-only">
          {latest && [latest.time, latest.label, latest.player, latest.team, latest.goals].filter(Boolean).join(", ")}
        </p>
      </div>
    </section>
  );
}
