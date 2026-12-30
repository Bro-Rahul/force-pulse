import { cache } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { requireSessionUser } from "@/common/data";
import { options } from "@/common/lib/auth/options";
import { isBackendTokenExpired } from "@/common/lib/auth/backendToken";
import { getTeamBySlug, listTeamEntries } from "@/features/teams/repository/teams.repo";
import { standings } from "@/features/tournaments/services/matches.service";
import { todayInIndia, tournamentPhase } from "@/features/tournaments/services/tournaments.service";
import { ApiError } from "@/common/repository/apiErrors";
import {
  listFixtures,
  listManagedTournamentTeams,
  listMatchEvents,
  listMyTournamentTeams,
  listTournamentTeams,
} from "@/features/tournaments/repository/matches.repo";
import {
  getPublicTournament,
  getTournamentDetails,
  listManagedTournaments,
  listTournamentManagers,
  listPublicTournaments,
} from "@/features/tournaments/repository/tournaments.repo";
import type { PublicTournamentType } from "@/features/tournaments/types/TournamentApiTypes";

/**
 * Every tournament, soonest first, with whether it's upcoming, live or past.
 * Null when the backend can't be reached. Fetches at request time, so render inside <Suspense>.
 */
export const getPublicTournaments = cache(async (): Promise<PublicTournamentType[] | null> => {
  await connection();
  const today = todayInIndia();
  try {
    const tournaments = (await listPublicTournaments()) ?? [];
    // Those without a start date go last.
    return tournaments
      .map((tournament) => ({ ...tournament, phase: tournamentPhase(tournament, today) }))
      .sort((a, b) => (a.startDate ?? "9999").localeCompare(b.startDate ?? "9999"));
  } catch {
    return null;
  }
});

/** Tournaments the visitor created or helps to manage. Undefined when they're signed out, null when they can't be loaded. */
export const getVisitorTournaments = cache(async (): Promise<PublicTournamentType[] | null | undefined> => {
  await connection();
  const token = (await getServerSession(options))?.user?.token;
  if (!token || isBackendTokenExpired(token)) return undefined;
  try {
    const today = todayInIndia();
    return ((await listManagedTournaments(token)) ?? []).map((tournament) => ({
      ...tournament,
      phase: tournamentPhase(tournament, today),
    }));
  } catch {
    return null;
  }
});

/** One tournament; deleted ones and unknown slugs render the not-found page. */
export const getTournament = cache(async (slug: string) => {
  await connection();
  try {
    return await getPublicTournament(slug);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
});

/** The tournament's rounds with their matches, or null when they can't be loaded. */
export const getFixtures = cache(async (slug: string) => {
  await connection();
  try {
    return (await listFixtures(slug)) ?? [];
  } catch {
    return null;
  }
});

/** The same as one list of matches. */
export const getMatches = cache(
  async (slug: string) => (await getFixtures(slug))?.flatMap(({ matches }) => matches) ?? null,
);

/** The tournament's teams with their players, or null when they can't be loaded. */
export const getTournamentTeams = cache(async (slug: string) => {
  await connection();
  try {
    return (await listTournamentTeams(slug)) ?? [];
  } catch {
    return null;
  }
});

/** Runs a manager's request; null when their permissions don't cover it. */
async function ifAllowed<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 403 || err.status === 401)) return null;
    throw err;
  }
}

/**
 * What the visitor may do with this tournament. `managed` is undefined when they don't manage it; `details` (the edit
 * form's values) is null when they may not edit, and `managers` is null when they aren't an admin.
 */
export const getTournamentAccess = cache(async (slug: string) => {
  const managed = (await getVisitorTournaments())?.find((tournament) => tournament.slug === slug);
  const user = managed && (await getServerSession(options))?.user;
  if (!user) return { managed: undefined, details: null, managers: null, canEdit: false, isAdmin: false, userId: null };

  const [details, managers] = await Promise.all([
    ifAllowed(getTournamentDetails(slug, user.token)),
    ifAllowed(listTournamentManagers(slug, user.token)),
  ]);
  return { managed, details, managers, canEdit: details !== null, isAdmin: managers !== null, userId: user.id };
});

/** One match with its tournament, teams and events (null when they can't be loaded). */
export const getMatchWithEvents = cache(async (slug: string, matchId: string) => {
  const [tournament, matches, teams] = await Promise.all([
    getTournament(slug),
    getMatches(slug),
    getTournamentTeams(slug),
  ]);
  if (!matches) throw new Error("The matches can't be loaded");
  const match = matches.find(({ id }) => String(id) === matchId);
  if (!match) notFound();
  return { tournament, match, teams, events: await listMatchEvents(match.id).catch(() => null) };
});

/** The same for the scorer screen. Everyone who manages the tournament may score. */
export const getMatchScoring = cache(async (slug: string, matchId: string) => {
  const [scoring, access] = await Promise.all([getMatchWithEvents(slug, matchId), getTournamentAccess(slug)]);
  return { ...scoring, canScore: access.managed !== undefined };
});

/**
 * One team in a tournament with its matches, and whether the visitor manages it. Only the team admin does, until the
 * tournament finishes; a team without one is managed by the tournament's editors. Whoever manages it also gets the
 * entry code and `club`, the club team's squad.
 */
export const getEntryAccess = cache(async (slug: string, entryId: string) => {
  const [tournament, teams, matches, access] = await Promise.all([
    getTournament(slug),
    listTournamentTeams(slug),
    getMatches(slug),
    getTournamentAccess(slug),
  ]);
  const entry = teams?.find(({ id }) => String(id) === entryId);
  if (!entry) notFound();

  const user = (await getServerSession(options))?.user;
  const token = user?.token && !isBackendTokenExpired(user.token) ? user.token : null;
  const manages = entry.adminId === null ? access.canEdit : entry.adminId === user?.id;
  const canManage = token !== null && !entry.readOnly && manages;
  const [entries, club] = await Promise.all([
    !canManage
      ? null
      : (entry.adminId !== null && entry.teamId !== null
          ? listTeamEntries(entry.teamId, token)
          : listManagedTournamentTeams(slug, token)
        ).catch(() => null),
    canManage && entry.teamSlug ? getTeamBySlug(entry.teamSlug, token).catch(() => null) : null,
  ]);
  const played = matches?.filter(({ teamA, teamB }) => teamA?.id === entry.id || teamB?.id === entry.id) ?? null;

  return {
    tournament,
    entry,
    matches: played,
    record: played && standings([entry], played)[0],
    canManage,
    signedIn: token !== null,
    entryCode: entries?.find(({ id }) => id === entry.id)?.joinCode ?? null,
    club,
  };
});

/** The tournament teams the user plays for or runs, each with its tournament. Null when they can't be loaded. */
export const getMyTournamentTeams = cache(async () => {
  const { token } = await requireSessionUser();
  try {
    const entries = (await listMyTournamentTeams(token)) ?? [];
    return await Promise.all(
      entries.map(async (entry) => ({
        entry,
        tournament: await getPublicTournament(entry.tournamentSlug).catch(() => null),
      })),
    );
  } catch {
    return null;
  }
});
