import type { FixtureStageType, FixtureType, MatchRequestType, MatchType } from "@/features/tournaments/types/MatchApiTypes";
import type { SportDetailType } from "@/features/tournaments/types/TournamentApiTypes";
import type { MatchValidatorType } from "@/features/tournaments/validators/fixtureValidators";

export const STAGE_LABELS: Record<FixtureStageType, string> = { LEAGUE: "League", KNOCKOUT: "Knockout" };

const isPlayed = ({ status }: MatchType) => status === "LIVE" || status === "COMPLETED";
const isOver = ({ status }: MatchType) => status === "COMPLETED" || status === "CANCELLED";

/** The match that sends its winner to this place, unless it was cancelled. */
const feeds = (matches: MatchType[], matchId: number, slot: "A" | "B") =>
  matches.some((match) => match.nextMatchId === matchId && match.nextMatchSlot === slot && match.status !== "CANCELLED");

/** What the backend allows, so that only controls that can work are shown. It checks every change again. */
export function roundRules(rounds: FixtureType[], format: SportDetailType["format"]) {
  const matches = rounds.flatMap((round) => round.matches);
  const league = matches.filter(({ stage }) => stage === "LEAGUE");
  // The knockout's teams come from the league, so the league can't change once there is one.
  const leagueOpen = format !== "LEAGUE_PLUS_KNOCKOUT" || !rounds.some(({ stage }) => stage === "KNOCKOUT");
  const newStages: FixtureStageType[] = [];
  if (format !== "KNOCKOUT" && leagueOpen) newStages.push("LEAGUE");
  if (format === "KNOCKOUT" || (format === "LEAGUE_PLUS_KNOCKOUT" && league.length > 0 && league.every(isOver))) {
    newStages.push("KNOCKOUT");
  }
  const inBracket = ({ id, nextMatchId }: MatchType) =>
    nextMatchId !== null || matches.some((match) => match.nextMatchId === id);
  const isOpen = (stage: FixtureStageType) => stage === "KNOCKOUT" || leagueOpen;

  return {
    /** The stages that can get another round. */
    newStages,
    canAddMatch: ({ stage }: FixtureType) => isOpen(stage),
    canDelete: (round: FixtureType) =>
      isOpen(round.stage) && !round.matches.some((match) => isPlayed(match) || inBracket(match)),
    canDeleteMatch: (match: MatchType) => isOpen(match.stage) && !isPlayed(match) && !inBracket(match),
    /** The places of a match that an earlier one decides. */
    decided: ({ id }: MatchType) => ({ teamAId: feeds(matches, id, "A"), teamBId: feeds(matches, id, "B") }),
  };
}

/** A match in the form, or an empty one. Its venue stays empty while it's the tournament's, so it keeps following that. */
export function matchFormValues(
  stage: FixtureStageType,
  match?: MatchType,
  tournamentVenue?: string | null,
): MatchValidatorType {
  const empty = stage === "KNOCKOUT" ? "none" : "";
  return {
    stage,
    teamAId: match?.teamA ? String(match.teamA.id) : empty,
    teamBId: match?.teamB ? String(match.teamB.id) : empty,
    startTime: match?.startTime?.slice(0, 16) ?? "",
    venue: !match?.venue || match.venue === tournamentVenue ? "" : match.venue,
  };
}

export const toMatchRequest = ({ teamAId, teamBId, startTime, venue }: MatchValidatorType): MatchRequestType => ({
  teamAId: Number(teamAId) || null,
  teamBId: Number(teamBId) || null,
  startTime: startTime || null,
  venue: venue || null,
});
