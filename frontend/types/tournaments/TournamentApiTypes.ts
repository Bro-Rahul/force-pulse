import type { AGE_LABELS, FORMAT_LABELS, GENDER_LABELS, PERMISSIONS, SPORT_LABELS } from "@/constants/tournaments";

/** Body of the `tournamentDetails` part of `POST /organize/tournaments/create` (backend `CreateNewTournamentRequest`). */
export type CreateTournamentRequestType = {
  name: string;
  description: string;
  /** ISO dates, e.g. "2027-01-15". */
  startDate: string;
  endDate: string;
  city: string;
  venue: string;
  gameRules: string;
  termsAndConditions: string;
  organiserName: string;
  /** Ten digits, without the country code. */
  organiserPhone: string;
  /** Services requested from Force. The backend needs a list, so send [] for none. */
  facilities: { name: string; description?: string }[];
};

export type TournamentStatusType = "DRAFT" | "LIVE" | "DELETED";

/** One row of `GET /tournaments` or `GET /organize/tournaments/managed-tournament` (backend `TournamentDetailsResponse`). */
export type TournamentSummaryType = {
  id: number;
  name: string;
  description: string | null;
  slug: string;
  /** Path relative to the backend's upload root, e.g. "tournament/uuid.png", or null. */
  banner: string | null;
  tournamentStatus: TournamentStatusType;
  /** Local date-times, e.g. "2027-01-15T00:00:00". */
  startDate: string | null;
  endDate: string | null;
  city: string | null;
  venue: string | null;
  /** Path like `banner`, or null. */
  logo: string | null;
  /** Who teams contact. Null for tournaments made before this was asked for. */
  organiserName: string | null;
  /** Ten digits. The public list only includes it for signed-in users. */
  organiserPhone: string | null;
};

/** `GET` / `PATCH /organize/tournaments/{slug}/tournament-detail` (backend `TournamentBaseDetails`). PATCH replaces every field. */
export type TournamentDetailsType = {
  name: string;
  description: string | null;
  /** Local date-times, e.g. "2027-01-15T00:00:00". */
  startDate: string | null;
  endDate: string | null;
  city: string | null;
  venue: string | null;
  gameRules: string | null;
  termsAndConditions: string | null;
  organiserName: string | null;
  organiserPhone: string | null;
};

export type SportType = keyof typeof SPORT_LABELS;

/** Where a published tournament is in time, from its dates. */
export type TournamentPhase = "upcoming" | "live" | "past";

/** A published tournament with the sports of its categories. */
export type PublicTournamentType = TournamentSummaryType & { sports: SportType[]; phase: TournamentPhase };

type SportDetails =
  | { cricketFormate: string; overs: string }
  | { teamVariation: string; matchDuration: string };

/** Body of `POST /organize/tournaments/{slug}/categories` (backend `CreateTournamentCategoryRequest`). */
export type CreateCategoryRequestType = {
  selectedSports: SportType;
  format: keyof typeof FORMAT_LABELS;
  genderFormat: keyof typeof GENDER_LABELS;
  ageFormat: keyof typeof AGE_LABELS;
  divisionName: string;
  totalTeams: number;
  playersPerTeam: number;
  substitutesAllow: number;
  /** Required for cricket and football; null for the other sports. */
  additionalDetails: { sport: SportDetails } | null;
};

/** One row of `GET /organize/tournaments/{slug}/categories` (backend `TournamentCategoryResponse`). */
export type TournamentCategoryType = Omit<CreateCategoryRequestType, "divisionName"> & {
  id: number;
  slug: string;
  tournamentSlug: string;
  /** Null only for categories made before division names were required. */
  divisionName: string | null;
};

export type TournamentPermissionType = keyof typeof PERMISSIONS;

/** One row of `GET /organize/tournaments/{slug}/access-control` (backend `TournamentManagersResponse`). */
export type TournamentManagerType = {
  id: number;
  username: string | null;
  email: string;
  /** Google photo URL. */
  profile: string | null;
  roles: TournamentPermissionType[];
};

/** `GET /tournaments/{slug}`: a published tournament (public). */
export type PublicTournamentDetailsType = TournamentDetailsType & { slug: string; banner: string | null };

/** `GET /organize/tournaments/{slug}/public-detail`. */
export type PublicControlType = { acceptRegistrations: boolean; tournamentStatus: TournamentStatusType };

export type RegisterPlayerType = {
  email: string;
  username: string;
  gender: "MALE" | "FEMALE" | "OTHER" | "";
  /** "yyyy-mm-dd". */
  dateOfBirth: string;
};

/** Body of `POST /tournaments/{slug}/{category}/register-team` (backend `TeamRegisterationRequest`). */
export type RegisterTeamRequestType = { teamName: string; playersList: RegisterPlayerType[] };
