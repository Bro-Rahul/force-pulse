import type { CreateTeamRequestType, TeamDetailType, TeamSummaryType } from "@/types/teams/TeamApiTypes";
import { api } from "../api";

/**
 * POST /teams (multipart). The backend reads `teamRequest` with @RequestPart, so it must be a JSON part
 * (a Blob typed application/json), not a plain text field. `teamBanner` is optional.
 */
export const createTeam = (payload: CreateTeamRequestType, banner: File | null, token: string) => {
    const body = new FormData();
    body.append("teamRequest", new Blob([JSON.stringify(payload)], { type: "application/json" }));
    if (banner && banner.size > 0) body.append("teamBanner", banner, banner.name);
    return api.post<void>("/teams", body, { token });
};

/** GET /teams: teams the signed-in user belongs to. */
export const listMyTeams = (token: string) => api.get<TeamSummaryType[]>("/teams", { token });

/** GET /teams/{slug}: one team with its admin and players. */
export const getTeamBySlug = (slug: string, token?: string) =>
    api.get<TeamDetailType>(`/teams/${encodeURIComponent(slug)}`, { token });
