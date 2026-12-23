import { cache } from "react";
import { notFound } from "next/navigation";
import { requireSessionUser } from "@/app/(root)/profile/data";
import { ApiError } from "@/repository/apiErrors";
import { listTournamentEntries } from "@/repository/teams/teams.repo";
import {
  getPublicControl,
  getTournamentDetails,
  listCategories,
  listManagedTournaments,
  listTournamentManagers,
} from "@/repository/tournaments/tournaments.repo";

/** Server-only loaders. They read the session cookie, so render them inside <Suspense>. */

export const getManagedTournaments = cache(
  async () => (await listManagedTournaments((await requireSessionUser()).token)) ?? [],
);

/** One of the user's own tournaments; anyone else's renders the not-found page. */
export const getManagedTournament = cache(async (id: string) => {
  const tournament = (await getManagedTournaments()).find((item) => String(item.id) === id);
  if (!tournament) notFound();
  return tournament;
});

/** The edit form's values, or null for a manager who may not edit (e.g. a scorer). */
export const getEditableDetails = cache(async (slug: string) => {
  const { token } = await requireSessionUser();
  try {
    return await getTournamentDetails(slug, token);
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) return null;
    throw err;
  }
});

/** Teams that have entered, or null for a manager who may not see them (e.g. a scorer). */
export const getTournamentEntries = cache(async (slug: string) => {
  const { token } = await requireSessionUser();
  try {
    return (await listTournamentEntries(slug, token)) ?? [];
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) return null;
    throw err;
  }
});

/** Everyone who can manage the tournament, or null for a manager who isn't an admin. */
export const getTournamentManagers = cache(async (slug: string) => {
  const { token } = await requireSessionUser();
  try {
    return (await listTournamentManagers(slug, token)) ?? [];
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) return null;
    throw err;
  }
});

/** Whether teams may register right now. */
export const getAcceptsRegistrations = cache(
  async (slug: string) => (await getPublicControl(slug, (await requireSessionUser()).token)).acceptRegistrations,
);

export const getTournamentCategories = cache(async (slug: string) => (await listCategories(slug)) ?? []);
