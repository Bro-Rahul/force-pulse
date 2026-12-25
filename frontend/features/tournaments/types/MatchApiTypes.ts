export type MatchStatusType = "SCHEDULED" | "LIVE" | "COMPLETED" | "CANCELLED";

/** A tournament's copy of a team; `id` is the entry's id, not the team's. */
type MatchTeamType = { id: number; name: string; banner: string | null };

/** One match (backend `MatchResponse`). The backend records who won, not the score. */
export type MatchType = {
  id: number;
  fixtureId: number;
  /** The stage, e.g. "Quarter finals". */
  fixtureName: string;
  teamA: MatchTeamType;
  teamB: MatchTeamType;
  /** Local date-time, or null until it's decided. */
  startTime: string | null;
  venue: string | null;
  status: MatchStatusType;
  result: "TEAM_A_WON" | "TEAM_B_WON" | "DRAW" | null;
  winnerId: number | null;
};

/** One row of `GET /tournaments/{slug}/fixtures` (backend `FixtureResponse`): a stage with its matches. */
export type FixtureType = { id: number; name: string; matches: MatchType[] };
