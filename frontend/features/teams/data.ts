import { cache } from "react";
import { notFound } from "next/navigation";
import { requireSessionUser } from "@/common/data";
import { ApiError } from "@/common/repository/apiErrors";
import { getTeamBySlug, listMyTeams, listTeamEntries } from "@/features/teams/repository/teams.repo";
import { getMatches } from "@/features/tournaments/data";
import { getPublicTournament } from "@/features/tournaments/repository/tournaments.repo";
import { standings } from "@/features/tournaments/services/matches.service";

/** Server-only loaders for the teams pages. They read the session cookie, so render them inside <Suspense>. */

export const getMyTeams = cache(async () => (await listMyTeams((await requireSessionUser()).token)) ?? []);

/** The user's teams with their squad size, and the team code for those they run (null if that part fails to load). */
export const getMyTeamsWithSquads = cache(async () => {
  const [{ token }, teams] = await Promise.all([requireSessionUser(), getMyTeams()]);
  return Promise.all(
    teams.map(async (team) => {
      const detail = await getTeamBySlug(team.slug, token).catch(() => null);
      return {
        team,
        playerCount: detail && detail.teamPlayers.length,
        teamCode: detail?.teamCode ?? null,
      };
    }),
  );
});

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

/** The team with whether the visitor runs it, which decides if they get its controls. */
export async function getTeamAccess(slug: string) {
  const [user, team] = await Promise.all([requireSessionUser(), getTeam(slug)]);
  return { user, team, isAdmin: team.adminId === user.id };
}

/** The team's tournaments, each with its public details and the team's record (null when they can't be loaded). */
export const getTeamTournaments = cache(async (teamId: number) =>
  Promise.all(
    (await getTeamEntries(teamId)).map(async (entry) => {
      const [tournament, matches] = await Promise.all([
        getPublicTournament(entry.tournamentSlug).catch(() => null),
        getMatches(entry.tournamentSlug),
      ]);
      return {
        entry,
        tournament,
        record: matches && standings([{ id: entry.id, teamName: entry.teamName }], matches)[0],
      };
    }),
  ),
);

/** Tournament entries the signed-in user plays in, across all their teams. */
export const getMyTournaments = cache(async () => {
  const [user, teams] = await Promise.all([requireSessionUser(), getMyTeams()]);
  const entries = await Promise.all(teams.map((team) => getTeamEntries(team.id)));
  return entries.flat().filter((entry) => entry.players.some((player) => player.id === user.id));
});
