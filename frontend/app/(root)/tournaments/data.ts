import { cache } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { todayInIndia, tournamentPhase } from "@/lib/tournaments";
import { ApiError } from "@/repository/apiErrors";
import {
  getLiveCategory,
  getLiveTournament,
  getPublicControl,
  listCategories,
  listLiveTournaments,
} from "@/repository/tournaments/tournaments.repo";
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

/** The signed-in visitor, or undefined when they're signed out. */
export const getVisitor = cache(async () => {
  await connection();
  const user = (await getServerSession(options))?.user;
  return user?.token && !isBackendTokenExpired(user.token) ? user : undefined;
});

async function orNotFound<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
}

/** One published tournament; drafts and unknown slugs render the not-found page. */
export const getTournament = cache(async (slug: string) => {
  const visitor = await getVisitor();
  return orNotFound(getLiveTournament(slug, visitor?.token));
});

export const getTournamentCategory = cache(async (slug: string, categorySlug: string) => {
  await connection();
  return orNotFound(getLiveCategory(slug, categorySlug));
});

/** Whether teams may register. Only signed-in visitors can be told, so it's undefined for the rest. */
export const getRegistrationsOpen = cache(async (slug: string) => {
  const visitor = await getVisitor();
  return visitor && (await getPublicControl(slug, visitor.token)).acceptRegistrations;
});
