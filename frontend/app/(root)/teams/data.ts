import { cache } from "react";
import { notFound } from "next/navigation";
import { requireSessionUser } from "@/app/(root)/profile/data";
import { ApiError } from "@/repository/apiErrors";
import { getTeamBySlug, listMyTeams } from "@/repository/teams/teams.repo";

/** Server-only loaders for the teams pages. They read the session cookie, so render them inside <Suspense>. */

export const getMyTeams = cache(async () => (await listMyTeams((await requireSessionUser()).token)) ?? []);

/** One team by slug; a missing team (backend sends 400 TEAM_NOTFOUND_TAKEN, or 404) renders the not-found page. */
export const getTeam = cache(async (slug: string) => {
  const { token } = await requireSessionUser();
  try {
    return await getTeamBySlug(slug, token);
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.code === "TEAM_NOTFOUND_TAKEN")) notFound();
    throw err;
  }
});
