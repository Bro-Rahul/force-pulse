import { cache } from "react";
import { notFound } from "next/navigation";
import { requireSessionUser } from "@/app/(root)/profile/data";
import { todayInIndia, tournamentPhase } from "@/lib/tournaments";
import { ApiError } from "@/repository/apiErrors";
import { getTeamBySlug, listMyTeams, listTeamEntries } from "@/repository/teams/teams.repo";
import { getPublicControl, listCategories, listLiveTournaments } from "@/repository/tournaments/tournaments.repo";
import type { SportType, TournamentCategoryType } from "@/types/tournaments/TournamentApiTypes";

/** Server-only loaders for the teams pages. They read the session cookie, so render them inside <Suspense>. */

export const getMyTeams = cache(async () => (await listMyTeams((await requireSessionUser()).token)) ?? []);

/** One team by slug; a missing team renders the not-found page. */
export const getTeam = cache(async (slug: string) => {
  const { token } = await requireSessionUser();
  try {
    return await getTeamBySlug(slug, token);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
});

export const getTeamEntries = cache(
  async (teamId: number) => (await listTeamEntries(teamId, (await requireSessionUser()).token)) ?? [],
);

/** Tournament entries the signed-in user plays in, across all their teams. */
export const getMyTournaments = cache(async () => {
  const [user, teams] = await Promise.all([requireSessionUser(), getMyTeams()]);
  const entries = await Promise.all(teams.map((team) => getTeamEntries(team.id)));
  return entries.flat().filter((entry) => entry.players.some((player) => player.id === user.id));
});

export type OpenCategory = TournamentCategoryType & { tournamentName: string };

/** Categories of live tournaments that a team playing this sport could enter. */
export async function getOpenCategories(sport: SportType): Promise<OpenCategory[]> {
  const today = todayInIndia();
  const { token } = await requireSessionUser();
  const tournaments = ((await listLiveTournaments()) ?? []).filter((item) => tournamentPhase(item, today) !== "past");
  const lists = await Promise.all(
    tournaments.map(async ({ slug, name }) => {
      const [control, categories] = await Promise.all([getPublicControl(slug, token), listCategories(slug)]);
      return control.acceptRegistrations
        ? (categories ?? []).map((category) => ({ ...category, tournamentName: name }))
        : [];
    }),
  );
  return lists.flat().filter((category) => category.selectedSports === sport);
}
