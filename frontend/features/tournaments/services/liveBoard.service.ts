import { minuteText, type EventRowType } from "@/features/tournaments/services/footballScoring.service";
import type { MatchEventType } from "@/features/tournaments/types/MatchApiTypes";

/** Team A is shown as the home team. */
export const SIDE_LABELS = { teamA: "Home", teamB: "Away" } as const;

/** Who scored a team's goals, first to last: "R. Sawant 18', 54'". Own goals count for the other team. */
export function goalScorers(rows: EventRowType[], side: "teamA" | "teamB"): string[] {
  const scorers = new Map<string, string[]>();
  for (const { eventType, label, side: playerSide, player, time } of [...rows].reverse()) {
    if (eventType !== "FOOTBALL.GOAL" || !time) continue;
    const ownGoal = label === "Own goal";
    if ((playerSide === side) === ownGoal) continue;
    const name = ownGoal ? `${player ?? "Unknown player"} (own goal)` : (player ?? "Unknown scorer");
    scorers.set(name, [...(scorers.get(name) ?? []), time]);
  }
  return [...scorers].map(([name, times]) => `${name} ${times.join(", ")}`);
}

/** What the timeline shows in place of a minute. */
export function timelineTime({ eventType, time, period }: EventRowType): string {
  if (eventType === "FOOTBALL.SHOOTOUT_KICK") return "Pens";
  if (time) return time;
  if (period === "1st half") return eventType === "MATCH.SEGMENT_STARTED" ? "KO" : "HT";
  return "–";
}

/** One event of the timeline: "A. D'Souza · GOAL (2 – 1)" over "Colaba United · Assist: R. Sawant". */
export function timelineText(row: EventRowType): { title: string; text: string } {
  const { eventType, label, player, team, note, details, goals } = row;
  const join = (...parts: (string | null)[]) => parts.filter(Boolean).join(" · ");
  switch (eventType) {
    case "FOOTBALL.GOAL":
      return {
        title: join(player, `${label === "Own goal" ? "OWN GOAL" : "GOAL"} (${goals})`),
        text: join(team, note, details),
      };
    case "FOOTBALL.SUBSTITUTION":
      return { title: join(label, team), text: join(player, details) };
    case "MATCH.SEGMENT_STARTED":
      return { title: label, text: "" };
    case "MATCH.SEGMENT_ENDED":
      return { title: join(label === "1st half ended" ? "Half time" : label, goals), text: "" };
    default:
      return { title: join(player, label), text: join(team, details) };
  }
}

/** The same event as a sentence, from what the scorer recorded. */
export function commentaryText({ eventType, label, player, team, note, details, goals }: EventRowType): string {
  const by = player ? `${player} (${team})` : team;
  const reason = details && details !== "Other" ? ` ${details}.` : "";
  switch (eventType) {
    case "FOOTBALL.GOAL":
      return label === "Own goal"
        ? `Own goal by ${by}. It's ${goals}.`
        : `GOAL! ${by} scores. ${note ? `${note}. ` : ""}It's ${goals}.`;
    case "FOOTBALL.YELLOW_CARD":
      return `${by} is shown a yellow card.${reason}`;
    case "FOOTBALL.RED_CARD":
      return `${by} is sent off.${reason}`;
    case "FOOTBALL.SUBSTITUTION":
      return `Change for ${team}: ${player}, ${details}.`;
    case "FOOTBALL.SHOOTOUT_KICK":
      return label === "Penalty scored" ? `${by} scores from the spot.` : `${by} doesn't score from the spot.`;
    case "MATCH.SEGMENT_STARTED":
      return `${label}.`;
    case "MATCH.SEGMENT_ENDED":
      return `${label}. It's ${goals}.`;
  }
}

/** What a player did, for the line-ups: goals and assists ("1G · 1A"), then cards and substitutions ("YC 24'"). */
export function playerNotes(events: MatchEventType[], memberId: number): { scoring: string; other: string } {
  let goals = 0;
  let assists = 0;
  const other: string[] = [];
  for (const { eventType, actorId, relatedActorId, meta } of events) {
    const at = meta.matchTime ? ` ${minuteText(meta.matchTime.minute, meta.matchTime.additionalMinute)}` : "";
    if (eventType === "FOOTBALL.GOAL") {
      if (relatedActorId === memberId) assists += 1;
      if (actorId !== memberId) continue;
      if (meta.scoringMethod === "OWN_GOAL") other.push(`OG${at}`);
      else goals += 1;
    }
    if (eventType === "FOOTBALL.YELLOW_CARD" && actorId === memberId) other.push(`YC${at}`);
    if (eventType === "FOOTBALL.RED_CARD" && actorId === memberId) other.push(`RC${at}`);
    if (eventType === "FOOTBALL.SUBSTITUTION") {
      if (meta.playerInId === memberId) other.push(`In${at}`);
      if (meta.playerOutId === memberId) other.push(`Off${at}`);
    }
  }
  return {
    scoring: [goals && `${goals}G`, assists && `${assists}A`].filter(Boolean).join(" · "),
    other: other.join(" · "),
  };
}
