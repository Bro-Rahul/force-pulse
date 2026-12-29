import type { FORMAT_LABELS, PERMISSIONS } from "@/features/tournaments/constants/tournaments";
import type { SPORT_LABELS } from "@/common/constants/sports";

/** Body of the `tournamentDetails` part of `POST /organize/tournaments/create` (backend `CreateNewTournamentRequest`). */
export type CreateTournamentRequestType = {
  name: string;
  /** Made from the name when left out. The backend adds the id if it's taken. */
  slug?: string;
  description: string;
  /** ISO dates, e.g. "2027-01-15". */
  startDate: string;
  endDate: string;
  city: string;
  venue: string;
  gameRules: string;
  termsAndConditions: string;
  sportDetail: SportDetailType;
  /** Services requested from Force. The backend needs a list, so send [] for none. */
  facilities: { name: string; description?: string }[];
};

/** Everyone sees DRAFT as upcoming, LIVE as live and COMPLETED as past. */
export type TournamentStatusType = "DRAFT" | "LIVE" | "COMPLETED" | "DELETED";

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
  sport: SportType;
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
};

export type SportType = keyof typeof SPORT_LABELS;

/** The tab a tournament is listed under. */
export type TournamentPhase = "upcoming" | "live" | "past";

export type PublicTournamentType = TournamentSummaryType & { phase: TournamentPhase };

type MatchDetails =
  | { cricketFormate: string; overs: string }
  | { teamVariation: string; matchDuration: string };

/** Anything else the organiser wants to state, e.g. "Squad size limit": "15 players". */
export type ExtraDetailType = { key: string; value: string };

/** Body of `PATCH /organize/tournaments/{slug}/sport-detail` (backend `TournamentSportDetails`). */
export type SportDetailType = {
  sport: SportType;
  format: keyof typeof FORMAT_LABELS;
  totalTeams: number;
  /** `sport` is required for cricket and football, and null for the other sports. */
  additionalDetails: { sport: MatchDetails | null; additionalDetails?: ExtraDetailType[] | null } | null;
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

/** `GET /tournaments/{slug}` (public, backend `TournamentPublicDetail`). */
export type PublicTournamentDetailsType = TournamentDetailsType & {
  slug: string;
  banner: string | null;
  tournamentStatus: TournamentStatusType;
  registeredTeams: number;
  sportDetail: SportDetailType;
  /** How many of each group go on to the knockout, or of the one table without groups. */
  qualifiersPerGroup: number | null;
  /** Who runs it, the organiser first. Missing from backends older than this field. */
  officials?: TournamentOfficialType[];
};

/** Someone who runs a tournament, with the contact details everyone sees. */
export type TournamentOfficialType = {
  id: number;
  username: string | null;
  /** Google photo URL. */
  profile: string | null;
  email: string;
  /** Ten digits, without the country code. */
  phoneNumber: string | null;
  roles: TournamentPermissionType[];
};

/** A tournament to pick from in a form. */
export type TournamentOptionType = { id: number; name: string };
