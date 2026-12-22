/** Body of the `teamRequest` part of `POST /teams` (backend `CreateNewTeamRequest`). All fields are required. */
export type CreateTeamRequestType = {
  name: string;
  teamBio: string;
  address: string;
};

/** One row of `GET /teams`: the signed-in user's teams (backend `TeamDetailsResponse`). */
export type TeamSummaryType = {
  id: number;
  slug: string;
  /** Path relative to the backend's upload root, e.g. "team/uuid.jpg", or null. */
  banner: string | null;
  name: string;
  teamBio: string;
  address: string;
  teamAdmin: string | null;
  teamAdminId: number | null;
};

/** `GET /teams/{slug}` (backend `TeamResponse`). */
export type TeamDetailType = {
  teamName: string;
  slug: string;
  teamBanner: string | null;
  teamBio: string;
  address: string;
  adminName: string | null;
  adminId: number | null;
  teamPlayers: { id: number; username: string; avatar: string | null }[];
};
