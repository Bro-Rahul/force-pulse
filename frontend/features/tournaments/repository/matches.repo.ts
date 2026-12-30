import { api } from "@/common/repository/api";
import { BASE_URL } from "@/common/repository/baseUrl";
import type { LineUpPlayerRequestType, TournamentEntryType, TournamentTeamRequestType } from "@/features/teams/types/TeamApiTypes";
import type {
  FixtureStageType,
  FixtureType,
  MatchEventRequestType,
  MatchEventType,
  MatchRequestType,
  MatchStatusType,
  SaveFixturesRequestType,
} from "@/features/tournaments/types/MatchApiTypes";

/** GET /tournaments/{slug}/fixtures: every stage with its matches (public). */
export const listFixtures = (slug: string) =>
  api.get<FixtureType[]>(`/tournaments/${encodeURIComponent(slug)}/fixtures`);

/** For editors: replaces everything saved for that stage. Refused once one of its matches has been played. */
export const saveFixtures = (slug: string, payload: SaveFixturesRequestType, token: string) =>
  api.put<FixtureType[]>(`/organize/tournaments/${encodeURIComponent(slug)}/fixtures`, payload, { token });

/** For editors, like the rest of the changes to single rounds and matches. The name has to be new. */
export const addFixture = (slug: string, payload: { name: string; stage: FixtureStageType }, token: string) =>
  api.post<FixtureType>(`/organize/tournaments/${encodeURIComponent(slug)}/fixtures`, payload, { token });

export const renameFixture = (slug: string, fixtureId: number, name: string, token: string) =>
  api.patch<void>(`/organize/tournaments/${encodeURIComponent(slug)}/fixtures/${fixtureId}`, { name }, { token });

/** Deletes its matches too. Refused once one has been played, or when it's part of a bracket. */
export const deleteFixture = (slug: string, fixtureId: number, token: string) =>
  api.delete(`/organize/tournaments/${encodeURIComponent(slug)}/fixtures/${fixtureId}`, { token });

export const addMatch = (slug: string, fixtureId: number, payload: MatchRequestType, token: string) =>
  api.post<void>(`/organize/tournaments/${encodeURIComponent(slug)}/fixtures/${fixtureId}/matches`, payload, { token });

/** Until the match starts. */
export const updateMatch = (matchId: number, payload: MatchRequestType, token: string) =>
  api.patch<void>(`/matches/${matchId}`, payload, { token });

/** Refused once it has been played, or when it's part of a bracket. */
export const deleteMatch = (matchId: number, token: string) => api.delete(`/matches/${matchId}`, { token });

/** GET /matches/{id}/events: everything that happened, oldest first (public). */
export const listMatchEvents = (matchId: number) => api.get<MatchEventType[]>(`/matches/${matchId}/events`);

/** The backend's public event stream of one match, going on after `lastEventId` if there is one. Server only. */
export const openMatchStream = (matchId: string, lastEventId: string | null, signal: AbortSignal) =>
  fetch(`${BASE_URL}/matches/${encodeURIComponent(matchId)}/live`, {
    cache: "no-store",
    headers: lastEventId ? { "Last-Event-ID": lastEventId } : undefined,
    signal,
  });

/** For scorers, like the three below. The match has to be live. */
export const publishMatchEvent = (matchId: number, payload: MatchEventRequestType, token: string) =>
  api.post<void>(`/matches/${matchId}/events`, payload, { token });

/** Corrects an event, which keeps its place. */
export const updateMatchEvent = (matchId: number, payload: MatchEventRequestType, token: string) =>
  api.put<void>(`/matches/${matchId}/events/${payload.sequenceNumber}`, payload, { token });

/** Any event, except that the start or end of a period has to be the last one. */
export const deleteMatchEvent = (matchId: number, sequenceNumber: number, token: string) =>
  api.delete(`/matches/${matchId}/events/${sequenceNumber}`, { token });

/** For editors, until the match starts. Null when it's to be decided again. */
export const setMatchTime = (matchId: number, startTime: string | null, token: string) =>
  api.patch<void>(`/matches/${matchId}/time`, { startTime }, { token });

/** Completing a match takes the result from its score. */
export const setMatchStatus = (matchId: number, status: MatchStatusType, token: string) =>
  api.patch<void>(`/matches/${matchId}/status`, { status }, { token });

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
