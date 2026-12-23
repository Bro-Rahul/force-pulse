import type {
    CreateCategoryRequestType,
    CreateTournamentRequestType,
    PublicControlType,
    PublicTournamentDetailsType,
    RegisterTeamRequestType,
    TournamentCategoryType,
    TournamentDetailsType,
    TournamentManagerType,
    TournamentPermissionType,
    TournamentStatusType,
    TournamentSummaryType,
} from "@/types/tournaments/TournamentApiTypes";
import { api } from "../api";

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

/** GET /tournaments: published tournaments (public). With a token, organisers' phone numbers are included. */
export const listLiveTournaments = (token?: string) => api.get<TournamentSummaryType[]>("/tournaments", { token });

/** PATCH /organize/tournaments/{slug}/status: LIVE publishes, DRAFT unpublishes. Tournament admins only. */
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

/** GET /organize/tournaments/{slug}/categories (public). */
export const listCategories = (slug: string) =>
    api.get<TournamentCategoryType[]>(`/organize/tournaments/${slug}/categories`);

export const createCategory = (slug: string, payload: CreateCategoryRequestType, token: string) =>
    api.post<void>(`/organize/tournaments/${slug}/categories`, payload, { token });

/** Send every field. The backend refuses a team limit below the number of teams already in. */
export const updateCategory = (slug: string, categorySlug: string, payload: CreateCategoryRequestType, token: string) =>
    api.patch<TournamentCategoryType>(`/organize/tournaments/${slug}/categories/${categorySlug}`, payload, { token });

export const deleteCategory = (slug: string, categorySlug: string, token: string) =>
    api.delete(`/organize/tournaments/${slug}/categories/${categorySlug}`, { token });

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

/** GET /organize/tournaments/{slug}/public-detail: whether it's published and taking teams. Any signed-in user. */
export const getPublicControl = (slug: string, token: string) =>
    api.get<PublicControlType>(`/organize/tournaments/${slug}/public-detail`, { token });

/** PATCH /organize/tournaments/{slug}/update-status: the status and whether teams may register, together. Admins only. */
export const setPublicControl = (
    slug: string,
    payload: { status: TournamentStatusType; acceptRegistrations: boolean },
    token: string,
) => api.patch<void>(`/organize/tournaments/${slug}/update-status`, payload, { token });

/** GET /tournaments/{slug}: one published tournament (public). With a token, the organiser's number is included. */
export const getLiveTournament = (slug: string, token?: string) =>
    api.get<PublicTournamentDetailsType>(`/tournaments/${encodeURIComponent(slug)}`, { token });

/** GET /tournaments/{slug}/{category}: one category of a published tournament (public). */
export const getLiveCategory = (slug: string, categorySlug: string) =>
    api.get<TournamentCategoryType>(`/tournaments/${encodeURIComponent(slug)}/${encodeURIComponent(categorySlug)}`);

/** Creates the team, accounts for players who have none, and the entry in this category. */
export const registerTeam = (slug: string, categorySlug: string, payload: RegisterTeamRequestType, token: string) =>
    api.post<{ tournamentTeamId: number; teamId: number; teamSlug: string }>(
        `/tournaments/${slug}/${categorySlug}/register-team`,
        payload,
        { token },
    );
