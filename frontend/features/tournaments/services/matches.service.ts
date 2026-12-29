import { PERIOD_LABELS } from "@/features/tournaments/constants/football";
import type { FootballScoreType, MatchType } from "@/features/tournaments/types/MatchApiTypes";
import type { SportType, TournamentPhase } from "@/features/tournaments/types/TournamentApiTypes";

/** The filter a match is listed under. A cancelled one won't be played, so it's past. */
export function matchPhase({ status }: Pick<MatchType, "status">): TournamentPhase {
  if (status === "SCHEDULED") return "upcoming";
  return status === "LIVE" ? "live" : "past";
}

const ORDER: Record<TournamentPhase, number> = { live: 0, upcoming: 1, past: 2 };

/** Live first, then the next to be played, then the latest results. Those without a time go last. */
export const inViewingOrder = (matches: MatchType[]) =>
  [...matches].sort((a, b) => {
    const phase = matchPhase(a);
    if (phase !== matchPhase(b)) return ORDER[phase] - ORDER[matchPhase(b)];
    if (!a.startTime || !b.startTime) return Number(!a.startTime) - Number(!b.startTime);
    return a.startTime.localeCompare(b.startTime) * (phase === "past" ? -1 : 1);
  });

// The backend sends local date-times without a zone, so they are read and shown as UTC to keep them unchanged.
const matchFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

/** "24 Dec, 4:00 pm". */
export const matchTime = (startTime: string | null) =>
  startTime ? matchFormat.format(new Date(`${startTime.slice(0, 16)}:00Z`)) : "Time to be decided";

export const TO_BE_DECIDED = "To be decided";

/** "2nd half" while it's played, "Half time" or "2nd half ended" after it. */
export function periodLabel({ period, inPlay }: FootballScoreType): string {
  if (!period) return "Not kicked off";
  if (inPlay) return PERIOD_LABELS[period];
  return period === "FIRST_HALF" ? "Half time" : `${PERIOD_LABELS[period]} ended`;
}

export function matchResult({ status, result, teamA, teamB, score }: MatchType): string {
  if (status === "LIVE") return score ? periodLabel(score) : "In play";
  if (status === "CANCELLED") return "Cancelled";
  if (status === "SCHEDULED") return "Not started";
  if (result === "DRAW") return "Draw";
  const won = `${(result === "TEAM_A_WON" ? teamA : teamB)?.name} won`;
  return score?.period === "PENALTY_SHOOTOUT" ? `${won} on penalties` : won;
}

export type StandingType = {
  id: number;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  /** Only from matches that were scored live. */
  goalsFor: number;
  goalsAgainst: number;
  /** Football's: 3 for a win and 1 for a draw. */
  points: number;
};

export const goalDifference = ({ goalsFor, goalsAgainst }: StandingType) => goalsFor - goalsAgainst;

const byWins = (a: StandingType, b: StandingType) => b.won - a.won || b.drawn - a.drawn || a.lost - b.lost;

const byPoints = (a: StandingType, b: StandingType) =>
  b.points - a.points || goalDifference(b) - goalDifference(a) || b.goalsFor - a.goalsFor;

/**
 * Every team's record in completed matches. Football goes by points, then goal difference, then goals scored; other
 * sports by most wins, then most draws, then fewest losses. Teams that are still level go by name.
 */
export function standings(
  teams: { id: number; teamName: string }[],
  matches: MatchType[],
  sport?: SportType,
): StandingType[] {
  const rows = new Map(
    teams.map(({ id, teamName }): [number, StandingType] => [
      id,
      { id, name: teamName, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 },
    ]),
  );
  for (const { status, teamA, teamB, winnerId, score } of matches) {
    if (status !== "COMPLETED") continue;
    const sides = [
      { id: teamA?.id, scored: score?.teamA.goals, conceded: score?.teamB.goals },
      { id: teamB?.id, scored: score?.teamB.goals, conceded: score?.teamA.goals },
    ];
    for (const { id, scored, conceded } of sides) {
      const row = id !== undefined && rows.get(id);
      if (!row) continue;
      row.played += 1;
      row[winnerId === null ? "drawn" : winnerId === id ? "won" : "lost"] += 1;
      row.points += winnerId === null ? 1 : winnerId === id ? 3 : 0;
      row.goalsFor += scored ?? 0;
      row.goalsAgainst += conceded ?? 0;
    }
  }
  const order = sport === "FOOTBALL" ? byPoints : byWins;
  return [...rows.values()].sort((a, b) => order(a, b) || a.name.localeCompare(b.name));
}
