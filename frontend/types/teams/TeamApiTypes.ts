import type { SportType } from "@/types/tournaments/TournamentApiTypes";

/** The `teamRequest` part of `POST /teams`, and the body of `PATCH /teams/{id}/team-detail` (backend `CreateNewTeamRequest`). */
export type TeamDetailsRequestType = {
  name: string;
  /** Can't be changed once it's set. */
  sport: SportType;
  /** Optional: send "" for none. */
  teamBio: string;
  address: string;
};

/** One row of `GET /teams`: the signed-in user's teams (backend `TeamDetailsResponse`). */
export type TeamSummaryType = {
  id: number;
  slug: string;
  /** The logo: a path relative to the backend's upload root, e.g. "team/uuid.jpg", or null. */
  banner: string | null;
  name: string;
  teamBio: string;
  address: string;
  teamAdmin: string | null;
  teamAdminId: number | null;
  /** Null for teams made before sports were added, until their owner picks one. */
  sport: SportType | null;
};

export type TeamPlayerType = {
  id: number;
  username: string;
  avatar: string | null;
  roleId: number | null;
  roleName: string | null;
};

/** A squad player the owner added by name and number, who has no account here yet. */
export type InvitedPlayerType = {
  id: number;
  name: string;
  /** Ten digits, without the country code. Only sent to the team owner. */
  phoneNumber: string | null;
  roleId: number | null;
  roleName: string | null;
  /** Only sent to the team owner. */
  inviteToken: string | null;
};

/** `GET /teams/{slug}` (backend `TeamResponse`). */
export type TeamDetailType = {
  teamId: number;
  teamName: string;
  slug: string;
  teamBanner: string | null;
  teamBio: string;
  address: string;
  adminName: string | null;
  adminId: number | null;
  sport: SportType | null;
  teamPlayers: TeamPlayerType[];
  /** Only sent to the team owner. */
  inviteToken: string | null;
  invitedPlayers: InvitedPlayerType[];
};

/** `GET /teams/invites/{token}` (backend `TeamInviteResponse`). */
export type TeamInviteType = {
  teamName: string;
  slug: string;
  teamBanner: string | null;
  sport: SportType | null;
  adminName: string | null;
  /** Set on a link made for one player. */
  playerName: string | null;
  roleName: string | null;
};

/** A team's entry in one tournament category (backend `TournamentEntryResponse`). */
export type TournamentEntryType = {
  id: number;
  tournamentId: number;
  tournamentName: string;
  categoryId: number;
  sport: SportType;
  divisionName: string | null;
  teamName: string;
  teamBanner: string | null;
  /** A player without an account has an invitedPlayerId and no id. */
  players: { id: number | null; invitedPlayerId: number | null; username: string; roleName: string | null }[];
};

/** Set one of the two ids: playerId for a member with an account, invitedPlayerId for one without. */
export type EntryPlayerType = { playerId: number | null; invitedPlayerId: number | null; roleId: number | null };
