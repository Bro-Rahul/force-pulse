import type {
    TeamDetailsRequestType,
    TeamDetailType,
    TeamInviteType,
    TeamPreviewType,
    TeamSummaryType,
    TournamentEntryType,
} from "@/features/teams/types/TeamApiTypes";
import { api } from "@/common/repository/api";

/**
 * POST /teams (multipart). The backend reads `teamRequest` with @RequestPart, so it must be a JSON part
 * (a Blob typed application/json), not a plain text field. The logo (`teamBanner`) is optional.
 */
export const createTeam = (payload: TeamDetailsRequestType, logo: File | null, token: string) => {
    const body = new FormData();
    body.append("teamRequest", new Blob([JSON.stringify(payload)], { type: "application/json" }));
    if (logo) body.append("teamBanner", logo, logo.name);
    return api.post<{ slug: string }>("/teams", body, { token });
};

/** PATCH /teams/{id}/team-detail. Renaming a team changes its slug, so use the returned one. */
export const updateTeam = (teamId: number, payload: TeamDetailsRequestType, token: string) =>
    api.patch<{ slug: string }>(`/teams/${teamId}/team-detail`, payload, { token });

export const updateTeamLogo = (teamId: number, logo: File, token: string) => {
    const body = new FormData();
    body.append("teamBanner", logo, logo.name);
    return api.patch<void>(`/teams/${teamId}/banner`, body, { token });
};

/** DELETE /teams/{id}: permanent, and takes its players, invites and tournament entries with it. */
export const deleteTeam = (teamId: number, token: string) => api.delete(`/teams/${teamId}`, { token });

/** GET /teams: teams the signed-in user belongs to. */
export const listMyTeams = (token: string) => api.get<TeamSummaryType[]>("/teams", { token });

/** GET /teams/{slug}: one team with its players. The owner also gets the invite links and added players' numbers. */
export const getTeamBySlug = (slug: string, token?: string) =>
    api.get<TeamDetailType>(`/teams/${encodeURIComponent(slug)}`, { token });

/* Squad (team owner only, except leaving) */

export const setMemberRole = (teamId: number, userId: number, roleId: number | null, token: string) =>
    api.patch<void>(`/teams/${teamId}/members/${userId}/role`, { roleId }, { token });

export const removeMember = (teamId: number, userId: number, token: string) =>
    api.patch<void>("/teams/remove-member", { teamId, userId }, { token });

/** An owner who leaves must name the member who takes over. */
export const leaveTeam = (teamId: number, userId: number, newAdminId: number | null, token: string) =>
    api.patch<void>("/teams/exit-team", { teamId, userId, newAdminId }, { token });

/** Returns the player's own invite token. */
export const invitePlayer = (
    teamId: number,
    player: { name: string; phoneNumber: string },
    token: string,
) => api.post<{ inviteToken: string }>(`/teams/${teamId}/invited-players`, player, { token });

export const setInvitedPlayerRole = (teamId: number, invitedId: number, roleId: number | null, token: string) =>
    api.patch<void>(`/teams/${teamId}/invited-players/${invitedId}/role`, { roleId }, { token });

export const removeInvitedPlayer = (teamId: number, invitedId: number, token: string) =>
    api.delete(`/teams/${teamId}/invited-players/${invitedId}`, { token });

/** Gives the team a new code, so the old one stops working. */
export const resetTeamCode = (teamId: number, token: string) =>
    api.post<void>(`/teams/${teamId}/team-code/reset`, undefined, { token });

/* Joining: with one player's own invite link, or with the team's code */

export const getTeamInvite = (inviteToken: string) =>
    api.get<TeamInviteType>(`/teams/invites/${encodeURIComponent(inviteToken)}`);

export const joinTeam = (inviteToken: string, token: string) =>
    api.post<{ slug: string }>(`/teams/invites/${encodeURIComponent(inviteToken)}/join`, undefined, { token });

export const getTeamByCode = (teamCode: string) =>
    api.get<TeamPreviewType>(`/teams/join/preview?teamCode=${encodeURIComponent(teamCode)}`);

export const joinTeamByCode = (teamCode: string, token: string) =>
    api.post<{ slug: string }>(`/teams/join?teamCode=${encodeURIComponent(teamCode)}`, undefined, { token });

/* Tournament entries */

export const listTeamEntries = (teamId: number, token: string) =>
    api.get<TournamentEntryType[]>(`/teams/${teamId}/entries`, { token });

export const withdrawEntry = (entryId: number, token: string) => api.delete(`/tournament-team/${entryId}`, { token });

/** Adds someone who already has an account. */
export const addMember = (teamId: number, email: string, token: string) =>
    api.patch<void>("/teams/add-member", { teamId, email }, { token });

/** The new owner must be a member. The old one stays in the team. */
export const transferTeam = (teamId: number, newAdminId: number, token: string) =>
    api.patch<void>("/teams/transfer-admin", { teamId, newAdminId }, { token });
