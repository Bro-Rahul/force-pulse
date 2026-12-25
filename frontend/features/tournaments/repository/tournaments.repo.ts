import type {
    CreateTournamentRequestType,
    PublicTournamentDetailsType,
    SportDetailType,
    TournamentDetailsType,
    TournamentManagerType,
    TournamentPermissionType,
    TournamentStatusType,
    TournamentSummaryType,
} from "@/features/tournaments/types/TournamentApiTypes";
import { api } from "@/common/repository/api";

/**
 * POST /organize/tournaments/create (multipart). `tournamentDetails` must be a JSON part (a Blob typed
 * application/json), not a plain text field. `bannerImage` is required; `logoImage` is not.
 */
export const createTournament = (
    payload: CreateTournamentRequestType,
    banner: File,
    logo: File | null,
    token: string,
) => {
    const body = new FormData();
    body.append("tournamentDetails", new Blob([JSON.stringify(payload)], { type: "application/json" }));
    body.append("bannerImage", banner, banner.name);
    if (logo) body.append("logoImage", logo, logo.name);
    return api.post<{ id: number }>("/organize/tournaments/create", body, { token });
};

/** GET /organize/tournaments/managed-tournament: tournaments the signed-in user can manage, drafts included. */
export const listManagedTournaments = (token: string) =>
    api.get<TournamentSummaryType[]>("/organize/tournaments/managed-tournament", { token });

/** GET /tournaments: upcoming, live and finished tournaments (public). */
export const listPublicTournaments = () => api.get<TournamentSummaryType[]>("/tournaments");

/** PATCH /organize/tournaments/{slug}/status. COMPLETED can't be undone. Tournament admins only. */
export const setTournamentStatus = (slug: string, status: TournamentStatusType, token: string) =>
    api.patch<void>(`/organize/tournaments/${slug}/status`, { status }, { token });

/** GET /organize/tournaments/{slug}/tournament-detail: every editable field. */
export const getTournamentDetails = (slug: string, token: string) =>
    api.get<TournamentDetailsType>(`/organize/tournaments/${slug}/tournament-detail`, { token });

/** The slug changes with the name, so use the returned one from then on. */
export const updateTournamentDetails = (slug: string, payload: TournamentDetailsType, token: string) =>
    api.patch<{ slug: string }>(`/organize/tournaments/${slug}/tournament-detail`, payload, { token });

/** PATCH /organize/tournaments/{slug}/banner (multipart). The old image is deleted. */
export const updateTournamentBanner = (slug: string, banner: File, token: string) => {
    const body = new FormData();
    body.append("bannerImage", banner, banner.name);
    return api.patch<void>(`/organize/tournaments/${slug}/banner`, body, { token });
};

/** PATCH /organize/tournaments/{slug}/logo (multipart). The old image is deleted. */
export const updateTournamentLogo = (slug: string, logo: File, token: string) => {
    const body = new FormData();
    body.append("logoImage", logo, logo.name);
    return api.patch<void>(`/organize/tournaments/${slug}/logo`, body, { token });
};

/** DELETE /organize/tournaments/{slug}: hides it everywhere; the backend keeps the record. Tournament admins only. */
export const deleteTournament = (slug: string, token: string) => api.delete(`/organize/tournaments/${slug}`, { token });

/** The sport can't change, nor the limit go below the number of teams, once teams are in. */
export const updateSportDetail = (slug: string, payload: SportDetailType, token: string) =>
    api.patch<SportDetailType>(`/organize/tournaments/${slug}/sport-detail`, payload, { token });

/** GET /organize/tournaments/{slug}/access-control: everyone who can manage it. Tournament admins only, like the three below. */
export const listTournamentManagers = (slug: string, token: string) =>
    api.get<TournamentManagerType[]>(`/organize/tournaments/${slug}/access-control`, { token });

/** The person must already have an account. If they already have access, the permission is added to theirs. */
export const addTournamentManager = (
    slug: string,
    payload: { email: string; permission: TournamentPermissionType },
    token: string,
) => api.post<void>(`/organize/tournaments/${slug}/access-control`, payload, { token });

/** Removing someone's only permission removes them from the tournament. */
export const editTournamentPermission = (
    slug: string,
    payload: { userId: number; permission: TournamentPermissionType; action: "ADD" | "REMOVE" },
    token: string,
) => api.patch<void>(`/organize/tournaments/${slug}/access-control`, payload, { token });

export const removeTournamentManager = (slug: string, userId: number, token: string) =>
    api.delete(`/organize/tournaments/${slug}/access-control/${userId}`, { token });

/** GET /tournaments/{slug}: one tournament (public). */
export const getPublicTournament = (slug: string) =>
    api.get<PublicTournamentDetailsType>(`/tournaments/${encodeURIComponent(slug)}`);
