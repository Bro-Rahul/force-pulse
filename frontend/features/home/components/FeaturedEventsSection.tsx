import Link from "next/link";
import { ROUTES } from "@/common/constants/routes";
import { SportFilter, SportFilterChips, SportFilterItem } from "@/features/tournaments/components/SportFilter";
import { TournamentCard } from "@/features/tournaments/components/TournamentCard";
import type { PublicTournamentType } from "@/features/tournaments/types/TournamentApiTypes";
import { SectionHeading } from "./SectionHeading";

type FeaturedEventsSectionProps = {
  tournaments: PublicTournamentType[];
  /** Shown instead of the cards when there are none (loading, empty or error message). */
  children?: React.ReactNode;
};

/** Tournaments, with a chip for each sport they include. */
export function FeaturedEventsSection({ tournaments, children }: FeaturedEventsSectionProps) {
  const sports = [...new Set(tournaments.map((tournament) => tournament.sport))];

  return (
    <section id="tournaments" className="scroll-mt-20 border-b border-outline-variant bg-surface-container py-12">
      <div className="page-container flex flex-col gap-gutter-lg">
        <SportFilter>
          <SectionHeading
            title="Featured tournaments"
            description="Being played now or coming up soon."
            action={sports.length > 1 && <SportFilterChips sports={sports} />}
          />

          {tournaments.length > 0 ? (
            <>
              <Link href={ROUTES.tournaments} className="self-start type-label text-primary underline-offset-4 hover:underline">
                See all tournaments
              </Link>
              <ul className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
                {tournaments.map((tournament) => (
                  <SportFilterItem key={tournament.id} sport={tournament.sport}>
                    <TournamentCard tournament={tournament} phase={tournament.phase} />
                  </SportFilterItem>
                ))}
              </ul>
            </>
          ) : (
            <div className="flex flex-col items-center gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center">
              {children}
            </div>
          )}
        </SportFilter>
      </div>
    </section>
  );
}
