import {
  GOAL_TECHNIQUES,
  PERIOD_LABELS,
  RED_REASONS,
  SCORING_METHODS,
  YELLOW_REASONS,
} from "@/features/tournaments/constants/football";
import type { TournamentEntryType } from "@/features/teams/types/TeamApiTypes";
import type {
  FootballPeriodType,
  FootballScoreType,
  MatchEventNameType,
  MatchEventRequestType,
  MatchEventType,
  MatchType,
} from "@/features/tournaments/types/MatchApiTypes";
import type { SportDetailType } from "@/features/tournaments/types/TournamentApiTypes";
import type { MatchEventValidatorType } from "@/features/tournaments/validators/matchEventValidators";

/** Minutes of each half of extra time. */
const EXTRA_HALF = 15;

/** A period being played: when it started, and the match minutes it goes from and to. */
export type ClockType = { startedAt: number; from: number; to: number };

const fullTime = ({ additionalDetails }: SportDetailType) => {
  const match = additionalDetails?.sport;
  return (match && "matchDuration" in match && Number(match.matchDuration)) || 90;
};

/** The clock of the period being played, from when it was started. Null in a break, or in the shootout. */
export function matchClock(
  score: FootballScoreType | null,
  events: MatchEventType[],
  sport: SportDetailType,
): ClockType | null {
  if (!score?.inPlay || !score.period || score.period === "PENALTY_SHOOTOUT") return null;
  const start = events.findLast(({ eventType }) => eventType === "MATCH.SEGMENT_STARTED")?.occurredAt;
  if (!start) return null;
  const full = fullTime(sport);
  const half = Math.ceil(full / 2);
  const [from, to] = {
    FIRST_HALF: [0, half],
    SECOND_HALF: [half, full],
    EXTRA_TIME_FIRST_HALF: [full, full + EXTRA_HALF],
    EXTRA_TIME_SECOND_HALF: [full + EXTRA_HALF, full + 2 * EXTRA_HALF],
  }[score.period];
  return { startedAt: Date.parse(start), from, to };
}

/** What the clock shows at `now` (seconds), and the minute an event then gets: 34:20 is the 35th minute, or 45+2. */
export function readClock({ startedAt, from, to }: ClockType, now: number) {
  const elapsed = Math.max(0, now - Math.floor(startedAt / 1000));
  const seconds = from * 60 + elapsed;
  const minute = Math.floor(seconds / 60) + 1;
  return {
    text: `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`,
    minute: Math.min(minute, to),
    additionalMinute: Math.max(0, minute - to),
  };
}

export const minuteText = (minute: number, additional?: number | null) =>
  additional ? `${minute}+${additional}'` : `${minute}'`;

const isLevel = ({ teamA, teamB }: FootballScoreType) =>
  teamA.goals === teamB.goals && teamA.shootoutGoals === teamB.shootoutGoals;

/** What the scorer can do next with the periods, and whether the match can end now. */
export function nextSteps({ score, stage }: Pick<MatchType, "score" | "stage">) {
  if (!score?.period) return { end: null, starts: [], canFinish: false, needsWinner: false };
  const { period, inPlay } = score;
  if (inPlay) return { end: period, starts: [], canFinish: false, needsWinner: false };
  const needsWinner = stage === "KNOCKOUT" && isLevel(score);
  const starts: FootballPeriodType[] = [];
  if (period === "FIRST_HALF") starts.push("SECOND_HALF");
  if (period === "SECOND_HALF" && needsWinner) starts.push("EXTRA_TIME_FIRST_HALF");
  if (period === "EXTRA_TIME_FIRST_HALF") starts.push("EXTRA_TIME_SECOND_HALF");
  if ((period === "SECOND_HALF" || period === "EXTRA_TIME_SECOND_HALF") && needsWinner) starts.push("PENALTY_SHOOTOUT");
  return { end: null, starts, canFinish: !needsWinner, needsWinner: needsWinner && period !== "FIRST_HALF" };
}

export const nextSequenceNumber = (events: MatchEventType[]) => (events.at(-1)?.sequenceNumber ?? 0) + 1;

export const segmentEvent = (
  change: "STARTED" | "ENDED",
  segmentType: FootballPeriodType,
  sequenceNumber: number,
): MatchEventRequestType => ({
  eventType: `MATCH.SEGMENT_${change}`,
  teamId: null,
  actorId: null,
  relatedActorId: null,
  sequenceNumber,
  occurredAt: new Date().toISOString(),
  meta: { segmentType },
});

/** The periods started so far that have a clock, first to last. */
export const timedPeriods = (events: MatchEventType[]) =>
  events.flatMap(({ eventType, meta }) =>
    eventType === "MATCH.SEGMENT_STARTED" && meta.segmentType && meta.segmentType !== "PENALTY_SHOOTOUT"
      ? meta.segmentType
      : [],
  );

/** Where in the match an event goes. */
export type EventPositionType = { sequenceNumber: number; opponentId: number };

/** What the form shows to edit this event. Players who left the line-up have to be chosen again. */
export function eventFormValues(
  { eventType, teamId, actorId, relatedActorId, meta }: MatchEventType,
  teams: { id: number; players: { value: string }[] }[],
): MatchEventValidatorType {
  const ownGoal = meta.scoringMethod === "OWN_GOAL";
  // The form has the team of the player who did it.
  const team = teams.find(({ id }) => (ownGoal ? id !== teamId : id === teamId)) ?? teams[0]!;
  const player = (id: number | null | undefined) =>
    team.players.some(({ value }) => value === String(id)) ? String(id) : "";
  const keyIn = <T extends object>(options: T, key: string | undefined) =>
    key !== undefined && key in options ? (key as keyof T) : undefined;
  const type = {
    "FOOTBALL.GOAL": ownGoal ? "OWN_GOAL" : "GOAL",
    "FOOTBALL.YELLOW_CARD": "YELLOW_CARD",
    "FOOTBALL.RED_CARD": "RED_CARD",
    "FOOTBALL.SUBSTITUTION": "SUBSTITUTION",
    "FOOTBALL.SHOOTOUT_KICK": meta.scored ? "KICK_SCORED" : "KICK_MISSED",
    "MATCH.SEGMENT_STARTED": "GOAL",
    "MATCH.SEGMENT_ENDED": "GOAL",
  } as const;
  const isSub = eventType === "FOOTBALL.SUBSTITUTION";
  const isCard = eventType === "FOOTBALL.YELLOW_CARD" || eventType === "FOOTBALL.RED_CARD";
  return {
    type: type[eventType],
    teamId: team.id,
    playerId: isSub ? player(meta.playerOutId) : actorId === null && !isCard ? "none" : player(actorId),
    relatedPlayerId: player(isSub ? meta.playerInId : relatedActorId),
    scoringMethod: keyIn(SCORING_METHODS, meta.scoringMethod) ?? "NORMAL",
    goalTechnique: keyIn(GOAL_TECHNIQUES, meta.goalTechnique) ?? "OTHER",
    reason: meta.reason ?? "",
    period: meta.matchTime?.period ?? "PENALTY_SHOOTOUT",
    minute: meta.matchTime ? String(meta.matchTime.minute) : "",
    additionalMinute: meta.matchTime?.additionalMinute ? String(meta.matchTime.additionalMinute) : "",
  };
}

export function toMatchEvent(
  { type, teamId, playerId, relatedPlayerId, period, minute, additionalMinute, ...details }: MatchEventValidatorType,
  { sequenceNumber, opponentId }: EventPositionType,
): MatchEventRequestType {
  const matchTime = { period, minute: Number(minute), additionalMinute: Number(additionalMinute) };
  const event = {
    teamId,
    // "none" and "" become null.
    actorId: Number(playerId) || null,
    relatedActorId: null,
    sequenceNumber,
    occurredAt: new Date().toISOString(),
  };
  switch (type) {
    case "GOAL":
      return {
        ...event,
        eventType: "FOOTBALL.GOAL",
        relatedActorId: Number(relatedPlayerId) || null,
        meta: { scoringMethod: details.scoringMethod, goalTechnique: details.goalTechnique, matchTime },
      };
    case "OWN_GOAL":
      return { ...event, eventType: "FOOTBALL.GOAL", teamId: opponentId, meta: { scoringMethod: "OWN_GOAL", matchTime } };
    case "YELLOW_CARD":
    case "RED_CARD":
      return { ...event, eventType: `FOOTBALL.${type}`, meta: { reason: details.reason || undefined, matchTime } };
    case "SUBSTITUTION":
      return {
        ...event,
        eventType: "FOOTBALL.SUBSTITUTION",
        actorId: null,
        meta: { playerOutId: Number(playerId), playerInId: Number(relatedPlayerId), matchTime },
      };
    case "KICK_SCORED":
    case "KICK_MISSED":
      return { ...event, eventType: "FOOTBALL.SHOOTOUT_KICK", meta: { scored: type === "KICK_SCORED" } };
  }
}

export type EventRowType = {
  id: number;
  sequenceNumber: number;
  eventType: MatchEventNameType;
  /** "62'", or "Shootout". Null for the start or end of a period. */
  time: string | null;
  period: string;
  /** What happened, e.g. "Yellow card". */
  label: string;
  tone: "badge-success" | "badge-gold" | "badge-error" | "badge-sport";
  player: string | null;
  /** The assist. */
  note: string | null;
  team: string | null;
  /** Which team that is. */
  side: "teamA" | "teamB" | null;
  /** The goals so far, "2 – 1". */
  goals: string;
  details: string;
};

/** The events in words, latest first. */
export function eventRows(
  events: MatchEventType[],
  { teamA, teamB }: Pick<MatchType, "teamA" | "teamB">,
  entries: { players: Pick<TournamentEntryType["players"][number], "memberId" | "username">[] }[],
): EventRowType[] {
  const names = new Map(entries.flatMap(({ players }) => players.map(({ memberId, username }) => [memberId, username])));
  const nameOf = (id: number | null | undefined) => (id ? (names.get(id) ?? "Removed player") : null);
  const reasons: Record<string, string> = { ...YELLOW_REASONS, ...RED_REASONS };
  let period: FootballPeriodType = "FIRST_HALF";
  const goals = { teamA: 0, teamB: 0 };

  return events
    .map(({ id, sequenceNumber, eventType, teamId, actorId, relatedActorId, meta }): EventRowType => {
      if (meta.segmentType) period = meta.segmentType;
      const { matchTime } = meta;
      const side: EventRowType["side"] =
        teamId === null ? null : teamId === teamA?.id ? "teamA" : teamId === teamB?.id ? "teamB" : null;
      if (eventType === "FOOTBALL.GOAL" && side) goals[side] += 1;
      const row = {
        id,
        sequenceNumber,
        eventType,
        side,
        goals: `${goals.teamA} – ${goals.teamB}`,
        time: matchTime ? minuteText(matchTime.minute, matchTime.additionalMinute) : null,
        period: PERIOD_LABELS[matchTime?.period ?? period],
        player: nameOf(actorId),
        note: null,
        team: [teamA, teamB].find((team) => team?.id === teamId)?.name ?? null,
        details: "",
      };
      switch (eventType) {
        case "FOOTBALL.GOAL": {
          if (meta.scoringMethod === "OWN_GOAL") {
            const scorerTeam = [teamA, teamB].find((team) => team && team.id !== teamId)?.name ?? null;
            return {
              ...row,
              label: "Own goal",
              tone: "badge-error",
              team: scorerTeam,
              side: side && (side === "teamA" ? "teamB" : "teamA"),
              details: `Goal for ${row.team}`,
            };
          }
          const technique = GOAL_TECHNIQUES[meta.goalTechnique as keyof typeof GOAL_TECHNIQUES];
          const assist = nameOf(relatedActorId);
          return {
            ...row,
            label: "Goal",
            tone: "badge-success",
            player: row.player ?? "Unknown scorer",
            note: assist && `Assist: ${assist}`,
            details: [meta.scoringMethod && SCORING_METHODS[meta.scoringMethod], technique].filter(Boolean).join(" · "),
          };
        }
        case "FOOTBALL.YELLOW_CARD":
          return { ...row, label: "Yellow card", tone: "badge-gold", details: reasons[meta.reason ?? ""] ?? "" };
        case "FOOTBALL.RED_CARD":
          return { ...row, label: "Red card", tone: "badge-error", details: reasons[meta.reason ?? ""] ?? "" };
        case "FOOTBALL.SUBSTITUTION":
          return {
            ...row,
            label: "Substitution",
            tone: "badge-sport",
            player: `${nameOf(meta.playerInId)} on`,
            details: `${nameOf(meta.playerOutId)} off`,
          };
        case "FOOTBALL.SHOOTOUT_KICK":
          return {
            ...row,
            time: "Shootout",
            player: row.player ?? "Unknown player",
            label: meta.scored ? "Penalty scored" : "Missed or saved",
            tone: meta.scored ? "badge-success" : "badge-error",
          };
        case "MATCH.SEGMENT_STARTED":
          return { ...row, label: `${row.period} started`, tone: "badge-sport" };
        case "MATCH.SEGMENT_ENDED":
          return { ...row, label: `${row.period} ended`, tone: "badge-sport" };
      }
    })
    .reverse();
}

/** "1 – 1" at half time, or null before it. */
export function halfTimeScore(events: MatchEventType[], teamAId?: number) {
  const end = events.findIndex(
    ({ eventType, meta }) => eventType === "MATCH.SEGMENT_ENDED" && meta.segmentType === "FIRST_HALF",
  );
  if (end < 0) return null;
  const goals = events.filter(
    ({ eventType, meta }) => eventType === "FOOTBALL.GOAL" && meta.matchTime?.period === "FIRST_HALF",
  );
  const teamA = goals.filter(({ teamId }) => teamId === teamAId).length;
  return `${teamA} – ${goals.length - teamA}`;
}

/** Each row of the match totals: [name, team A's, team B's]. */
export function matchTotals(
  score: FootballScoreType | null,
  events: MatchEventType[],
  { teamA, teamB }: Pick<MatchType, "teamA" | "teamB">,
): [string, number, number][] {
  const subs = (teamId?: number) =>
    events.filter((event) => event.eventType === "FOOTBALL.SUBSTITUTION" && event.teamId === teamId).length;
  const rows: [string, number, number][] = [
    ["Goals", score?.teamA.goals ?? 0, score?.teamB.goals ?? 0],
    ["Yellow cards", score?.teamA.yellowCards ?? 0, score?.teamB.yellowCards ?? 0],
    ["Red cards", score?.teamA.redCards ?? 0, score?.teamB.redCards ?? 0],
    ["Substitutions", subs(teamA?.id), subs(teamB?.id)],
  ];
  if (score?.period === "PENALTY_SHOOTOUT") {
    rows.splice(1, 0, ["Shootout", score.teamA.shootoutGoals, score.teamB.shootoutGoals]);
  }
  return rows;
}
