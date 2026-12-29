import type { SportType } from "@/features/tournaments/types/TournamentApiTypes";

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
  /** The team's image: a path relative to the backend's upload root, e.g. "team/uuid.jpg", or null. */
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
  /** What players type to join. Only sent to the team owner. */
  teamCode: string | null;
  invitedPlayers: InvitedPlayerType[];
};

/** `GET /teams/join/preview` (backend `TeamJoinPreviewResponse`). */
export type TeamPreviewType = {
  teamName: string;
  slug: string;
  teamBanner: string | null;
  sport: SportType | null;
  adminName: string | null;
};

/** One player's own invite: `GET /teams/invites/{token}` (backend `TeamInviteResponse`). */
export type TeamInviteType = TeamPreviewType & {
  playerName: string | null;
  roleName: string | null;
};

/** A team's copy in one tournament (backend `TournamentEntryResponse`). */
export type TournamentEntryType = {
  id: number;
  tournamentId: number;
  tournamentName: string;
  tournamentSlug: string;
  sport: SportType;
  /** The club team it was copied from; null, like the admin, for one made only for this tournament. */
  teamId: number | null;
  /** Missing from backends older than this field. */
  teamSlug?: string | null;
  adminId: number | null;
  adminName: string | null;
  teamName: string;
  teamBanner: string | null;
  teamBio: string | null;
  address: string | null;
  /** What players enter to join this tournament team. Only sent to those who manage it. */
  joinCode: string | null;
  /** The tournament has finished, so the team can't be changed. */
  readOnly: boolean;
  /** Its group in the league stage; null when the tournament has none. */
  groupId: number | null;
  groupName: string | null;
  /** A player without an account has no id. */
  players: {
    memberId: number;
    id: number | null;
    invitedPlayerId: number | null;
    username: string;
    /** Null without an account. Missing from backends older than this field. */
    avatar?: string | null;
    roleId: number | null;
    roleName: string | null;
  }[];
};

/** One player in `PUT /tournament-team/{id}/players`: exactly one of the ids, or a name with a phone number. */
export type LineUpPlayerRequestType = { roleId: number | null } & (
  | { memberId: number }
  | { playerId: number }
  | { invitedPlayerId: number }
  | { name: string; phoneNumber: string }
);

/** Body of `POST /organize/tournaments/{slug}/teams`: a team that exists only in that tournament. */
export type TournamentTeamRequestType = { name: string; address: string; teamBio: string };
