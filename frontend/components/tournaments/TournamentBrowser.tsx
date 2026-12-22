"use client";

import { useState } from "react";
import { SPORT_LABELS } from "@/constants/tournaments";
import type { PublicTournamentType, SportType, TournamentPhase } from "@/types/tournaments/TournamentApiTypes";
import { TournamentCard } from "./TournamentCard";

const PHASES: { phase: TournamentPhase; label: string; empty: string }[] = [
  { phase: "upcoming", label: "Upcoming", empty: "No upcoming tournaments right now." },
  { phase: "live", label: "Live", empty: "No tournaments are being played today." },
  { phase: "past", label: "Past", empty: "No tournaments have finished yet." },
];

/** Upcoming / Live / Past tabs with a sport filter. Opens on Live when something is being played. */
export function TournamentBrowser({ tournaments }: { tournaments: PublicTournamentType[] }) {
  const [phase, setPhase] = useState<TournamentPhase>(() =>
    tournaments.some((tournament) => tournament.phase === "live") ? "live" : "upcoming",
  );
  const [sport, setSport] = useState<SportType | null>(null);

  const sports = (Object.keys(SPORT_LABELS) as SportType[]).filter((item) =>
    tournaments.some((tournament) => tournament.sports.includes(item)),
  );
  const matching = sport ? tournaments.filter((tournament) => tournament.sports.includes(sport)) : tournaments;
  const shown = matching.filter((tournament) => tournament.phase === phase);
  // The list is soonest first; for past ones, the latest is the most useful.
  if (phase === "past") shown.reverse();
  const current = PHASES.find((item) => item.phase === phase)!;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-md md:flex-row md:items-center md:justify-between">
        <div
          role="group"
          aria-label="Show tournaments"
          className="grid grid-cols-3 gap-gutter-xs rounded-full border border-outline-variant bg-surface-container-lowest p-1 sm:inline-grid"
        >
          {PHASES.map((item) => (
            <button
              key={item.phase}
              type="button"
              aria-pressed={phase === item.phase}
              onClick={() => setPhase(item.phase)}
              className="inline-flex h-10 items-center justify-center gap-gutter-xs rounded-full px-3 type-label whitespace-nowrap text-on-surface-variant transition-state hover:text-primary focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-primary aria-pressed:text-on-primary sm:px-gutter-md"
            >
              {item.label}
              <span className="tabular-nums opacity-80">
                {matching.filter((tournament) => tournament.phase === item.phase).length}
              </span>
            </button>
          ))}
        </div>

        {sports.length > 1 && (
          <div role="group" aria-label="Filter by sport" className="flex flex-wrap gap-gutter-sm">
            {[null, ...sports].map((item) => (
              <button
                key={item ?? "all"}
                type="button"
                className="chip"
                aria-pressed={sport === item}
                onClick={() => setSport(item)}
              >
                {item ? SPORT_LABELS[item] : "All sports"}
              </button>
            ))}
          </div>
        )}
      </div>

      <section aria-label={`${current.label} tournaments`} aria-live="polite">
        {shown.length > 0 ? (
          <ul className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
            {shown.map((tournament) => (
              <li key={tournament.id} className="grid">
                <TournamentCard tournament={tournament} sports={tournament.sports} phase={tournament.phase} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center type-body text-on-surface-variant">
            {current.empty}
          </p>
        )}
      </section>
    </div>
  );
}
