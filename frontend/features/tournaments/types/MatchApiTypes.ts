export type MatchStatusType = "SCHEDULED" | "LIVE" | "COMPLETED" | "CANCELLED";

/** League matches count in the points table; knockout matches need a winner, who goes on to the next one. */
export type FixtureStageType = "LEAGUE" | "KNOCKOUT";

/** A tournament's copy of a team; `id` is the entry's id, not the team's. */
type MatchTeamType = { id: number; name: string; banner: string | null };

export type FootballPeriodType =
  | "FIRST_HALF"
  | "SECOND_HALF"
  | "EXTRA_TIME_FIRST_HALF"
  | "EXTRA_TIME_SECOND_HALF"
  | "PENALTY_SHOOTOUT";

/** redCards is how many players were sent off, including for a second yellow card. */
type FootballSideType = { goals: number; shootoutGoals: number; yellowCards: number; redCards: number };

/** The score so far (backend `FootBallScoreboard`). `period` is the last one started; `inPlay` is false once it ended. */
export type FootballScoreType = {
  sport: "FOOTBALL";
  teamA: FootballSideType;
  teamB: FootballSideType;
  period: FootballPeriodType | null;
  inPlay: boolean;
};

/** Football events, and the `MATCH.` ones that start and end a period. */
export type MatchEventNameType =
  | "FOOTBALL.GOAL"
  | "FOOTBALL.YELLOW_CARD"
  | "FOOTBALL.RED_CARD"
  | "FOOTBALL.SUBSTITUTION"
  | "FOOTBALL.SHOOTOUT_KICK"
  | "MATCH.SEGMENT_STARTED"
  | "MATCH.SEGMENT_ENDED";

/** Body of `POST /matches/{id}/events` (backend `MatchEventRequest`). Players are `memberId`s from the line-up. */
export type MatchEventRequestType = {
  eventType: MatchEventNameType;
  /** For a goal, the team it counts for, also when it's an own goal. */
  teamId: number | null;
  actorId: number | null;
  relatedActorId: number | null;
  /** The last event's plus one, so sending one twice can't count twice. */
  sequenceNumber: number;
  /** ISO time. */
  occurredAt: string | null;
  /** Which of these there are depends on the event (backend `FootBallMeta`). */
  meta: {
    scoringMethod?: "NORMAL" | "PENALTY" | "FREE_KICK" | "OWN_GOAL";
    goalTechnique?: string;
    reason?: string;
    playerOutId?: number;
    playerInId?: number;
    scored?: boolean;
    segmentType?: FootballPeriodType;
    matchTime?: { period: FootballPeriodType; minute: number; additionalMinute?: number | null };
  };
};

/** One row of `GET /matches/{id}/events`, oldest first. */
export type MatchEventType = MatchEventRequestType & { id: number };

/** One match (backend `MatchResponse`). */
export type MatchType = {
  id: number;
  fixtureId: number;
  /** The stage, e.g. "Quarter finals". */
  fixtureName: string;
  /** Null while a knockout place is to be decided. */
  teamA: MatchTeamType | null;
  teamB: MatchTeamType | null;
  /** Local date-time, or null until it's decided. */
  startTime: string | null;
  venue: string | null;
  status: MatchStatusType;
  result: "TEAM_A_WON" | "TEAM_B_WON" | "DRAW" | null;
  winnerId: number | null;
  stage: FixtureStageType;
  /** Order within a knockout round, from the top of the bracket. */
  bracketPosition: number | null;
  /** The knockout match the winner goes on to, as team A or B. */
  nextMatchId: number | null;
  nextMatchSlot: "A" | "B" | null;
  /** Null when it wasn't scored live. */
  score: FootballScoreType | null;
};

/**
 * One change in `GET /matches/{id}/live` (backend `LiveMessage`), which sends them in lists. `match` is how it stands
 * afterwards. RESET comes first and starts from nothing; the events right after it have no `match` of their own.
 */
export type LiveMessageType =
  | { type: "RESET" | "STATUS"; match: MatchType }
  | { type: "EVENT"; match?: MatchType; event: MatchEventType }
  | { type: "UNDO"; match: MatchType; undoneSequence: number };

/** One row of `GET /tournaments/{slug}/fixtures` (backend `FixtureResponse`): a stage with its matches. */
export type FixtureType = { id: number; name: string; stage: FixtureStageType; matches: MatchType[] };

/**
 * Body of `POST /organize/tournaments/{slug}/fixtures/{fixtureId}/matches` and `PATCH /matches/{id}` (backend
 * `MatchRequest`), which replaces every field. Without a venue, the match is at the tournament's.
 */
export type MatchRequestType = {
  teamAId: number | null;
  teamBId: number | null;
  startTime: string | null;
  venue: string | null;
};

/**
 * `PUT /organize/tournaments/{slug}/fixtures` (backend `SaveFixturesRequest`): every round of a stage, first to last.
 * `key` is any text that is unique in the request, which `nextKey` uses to say where the winner goes on to.
 */
export type SaveFixturesRequestType = {
  stage: FixtureStageType;
  fixtures: {
    name: string;
    matches: {
      key: string;
      teamAId: number | null;
      teamBId: number | null;
      nextKey?: string;
      nextSlot?: "A" | "B";
    }[];
  }[];
};
