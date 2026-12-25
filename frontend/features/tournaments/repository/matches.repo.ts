import { api } from "@/common/repository/api";
import type { LineUpPlayerRequestType, TournamentEntryType, TournamentTeamRequestType } from "@/features/teams/types/TeamApiTypes";
import type { FixtureType } from "@/features/tournaments/types/MatchApiTypes";

/** GET /tournaments/{slug}/fixtures: every stage with its matches (public). */
export const listFixtures = (slug: string) =>
  api.get<FixtureType[]>(`/tournaments/${encodeURIComponent(slug)}/fixtures`);

/** GET /tournaments/{slug}/teams: every team in the tournament with its players (public). */
export const listTournamentTeams = (slug: string) =>
  api.get<TournamentEntryType[]>(`/tournaments/${encodeURIComponent(slug)}/teams`);

/** For editors: makes a team that exists only in this tournament. */
export const addTournamentTeam = (slug: string, payload: TournamentTeamRequestType, token: string) =>
  api.post<TournamentEntryType>(`/organize/tournaments/${encodeURIComponent(slug)}/teams`, payload, { token });

/** For editors: adds an existing team, with its admin. `name` is only needed when another team here has its name. */
export const addTournamentTeamByCode = (slug: string, payload: { teamCode: string; name?: string }, token: string) =>
  api.post<TournamentEntryType>(`/organize/tournaments/${encodeURIComponent(slug)}/teams/by-code`, payload, { token });

export const updateTournamentTeamBanner = (entryId: number, banner: File, token: string) => {
  const body = new FormData();
  body.append("teamBanner", banner, banner.name);
  return api.patch<void>(`/tournament-team/${entryId}/banner`, body, { token });
};

export const updateTournamentTeam = (entryId: number, payload: TournamentTeamRequestType, token: string) =>
  api.patch<void>(`/tournament-team/${entryId}`, payload, { token });

/** For editors: the same teams as the public list, with their entry codes. */
export const listManagedTournamentTeams = (slug: string, token: string) =>
  api.get<TournamentEntryType[]>(`/organize/tournaments/${encodeURIComponent(slug)}/entries`, { token });

export const getTournamentTeam = (slug: string, entryId: number) =>
  api.get<TournamentEntryType>(`/tournaments/${encodeURIComponent(slug)}/teams/${entryId}`);

/** Replaces the whole line-up: anyone left out is removed from it. */
export const updateLineUp = (entryId: number, players: LineUpPlayerRequestType[], token: string) =>
  api.put<void>(`/tournament-team/${entryId}/players`, { players }, { token });

/** Gives the tournament team a new code, so the old one stops working. */
export const resetEntryCode = (entryId: number, token: string) =>
  api.post<{ joinCode: string }>(`/tournament-team/${entryId}/join-code/reset`, undefined, { token });

export const getTournamentTeamByCode = (entryCode: string) =>
  api.get<TournamentEntryType>(`/tournament-team/join/${encodeURIComponent(entryCode)}`);

export const joinTournamentTeam = (entryCode: string, token: string) =>
  api.post<TournamentEntryType>(`/tournament-team/join/${encodeURIComponent(entryCode)}`, undefined, { token });

/** The tournament teams the signed-in user plays for, or whose club team they run. */
export const listMyTournamentTeams = (token: string) =>
  api.get<TournamentEntryType[]>("/tournament-team/mine", { token });
