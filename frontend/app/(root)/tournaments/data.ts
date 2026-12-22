import { cache } from "react";
import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { todayInIndia, tournamentPhase } from "@/lib/tournaments";
import { listCategories, listLiveTournaments } from "@/repository/tournaments/tournaments.repo";
import type { PublicTournamentType } from "@/types/tournaments/TournamentApiTypes";

/**
 * Published tournaments, soonest first, with their sports and whether they are upcoming, live or past.
 * Signed-in visitors also get the organisers' numbers. Null when the backend can't be reached. Fetches at request time, so render inside <Suspense>.
 */
export const getPublicTournaments = cache(async (): Promise<PublicTournamentType[] | null> => {
  await connection();
  const today = todayInIndia();
  const token = (await getServerSession(options))?.user?.token;
  try {
    const tournaments = (await listLiveTournaments(token && !isBackendTokenExpired(token) ? token : undefined)) ?? [];
    const withSports = await Promise.all(
      tournaments.map(async (tournament) => {
        const categories = (await listCategories(tournament.slug)) ?? [];
        return {
          ...tournament,
          sports: [...new Set(categories.map((category) => category.selectedSports))],
          phase: tournamentPhase(tournament, today),
        };
      }),
    );
    // Those without a start date go last.
    return withSports.sort((a, b) => (a.startDate ?? "9999").localeCompare(b.startDate ?? "9999"));
  } catch {
    return null;
  }
});
