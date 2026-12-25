import type { MatchType } from "@/features/tournaments/types/MatchApiTypes";
import type { TournamentPhase } from "@/features/tournaments/types/TournamentApiTypes";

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

export function matchResult({ status, result, teamA, teamB }: MatchType): string {
  if (status === "LIVE") return "In play";
  if (status === "CANCELLED") return "Cancelled";
  if (status === "SCHEDULED") return "Not started";
  if (result === "DRAW") return "Draw";
  return `${result === "TEAM_A_WON" ? teamA.name : teamB.name} won`;
}

export type StandingType = { id: number; name: string; played: number; won: number; drawn: number; lost: number };

/** Every team's record in completed matches: most wins first, then most draws, then fewest losses. */
export function standings(teams: { id: number; teamName: string }[], matches: MatchType[]): StandingType[] {
  const rows = new Map(
    teams.map(({ id, teamName }) => [id, { id, name: teamName, played: 0, won: 0, drawn: 0, lost: 0 }]),
  );
  for (const { status, teamA, teamB, winnerId } of matches) {
    if (status !== "COMPLETED") continue;
    for (const { id } of [teamA, teamB]) {
      const row = rows.get(id);
      if (!row) continue;
      row.played += 1;
      row[winnerId === null ? "drawn" : winnerId === id ? "won" : "lost"] += 1;
    }
  }
  return [...rows.values()].sort(
    (a, b) => b.won - a.won || b.drawn - a.drawn || a.lost - b.lost || a.name.localeCompare(b.name),
  );
}
