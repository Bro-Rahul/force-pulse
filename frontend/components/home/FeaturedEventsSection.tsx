"use client";

import { useState } from "react";
import Link from "next/link";
import { SectionHeading } from "@/components/home/SectionHeading";
import { TournamentCard } from "@/components/tournaments/TournamentCard";
import { ROUTES } from "@/constants/routes";
import { SPORT_LABELS } from "@/constants/tournaments";
import type { PublicTournamentType, SportType } from "@/types/tournaments/TournamentApiTypes";

type FeaturedEventsSectionProps = {
  tournaments: PublicTournamentType[];
  /** Shown instead of the cards when there are none (loading, empty or error message). */
  children?: React.ReactNode;
};

/** Published tournaments, with a chip for each sport they include. */
export function FeaturedEventsSection({ tournaments, children }: FeaturedEventsSectionProps) {
  const [filter, setFilter] = useState<SportType | null>(null);
  const sports = [...new Set(tournaments.flatMap((tournament) => tournament.sports))];
  const shown = filter ? tournaments.filter((tournament) => tournament.sports.includes(filter)) : tournaments;

  return (
    <section id="tournaments" className="scroll-mt-20 border-b border-outline-variant bg-surface-container py-12">
      <div className="page-container flex flex-col gap-gutter-lg">
        <SectionHeading
          title="Featured tournaments"
          description="Being played now or coming up soon."
          action={
            sports.length > 1 && (
              <div role="group" aria-label="Filter tournaments by sport" className="flex flex-wrap items-center gap-gutter-sm">
                {[null, ...sports].map((sport) => (
                  <button
                    key={sport ?? "all"}
                    type="button"
                    aria-pressed={filter === sport}
                    onClick={() => setFilter(sport)}
                    className="chip"
                  >
                    {sport ? SPORT_LABELS[sport] : "All sports"}
                  </button>
                ))}
              </div>
            )
          }
        />

        {tournaments.length > 0 && (
          <Link href={ROUTES.tournaments} className="self-start type-label text-primary underline-offset-4 hover:underline">
            See all tournaments
          </Link>
        )}
        {tournaments.length > 0 ? (
          <ul className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
            {shown.map((tournament) => (
              <li key={tournament.id} className="grid">
                <TournamentCard tournament={tournament} sports={tournament.sports} phase={tournament.phase} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
