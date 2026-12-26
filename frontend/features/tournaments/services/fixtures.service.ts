import { fromRounds, roundRobin, singleElimination, type MatchInput, type Stage } from "react-brackets";
import type { SportDetailType } from "@/features/tournaments/types/TournamentApiTypes";

export type FixtureTeamType = { id: number; name: string };

function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/**
 * Draws the teams in a random order: a bracket for a knockout, or everyone against everyone once for a league.
 * A league + knockout only gets its league here, as its results decide who plays the knockout. Needs two teams.
 */
export function drawFixtures(teams: FixtureTeamType[], format: SportDetailType["format"]): Stage {
  const participants = shuffled(teams).map(({ id, name }) => ({ id: String(id), name }));
  return format === "KNOCKOUT" ? singleElimination(participants) : roundRobin(participants);
}

/**
 * Puts two teams in each other's places. In a knockout that covers the whole bracket, so a team with a bye takes it
 * along. In a league it's only the match's round, so nobody plays twice in it; either team may be resting there.
 */
export function swapFixtureTeams(stage: Stage, matchId: string, teamId: string, otherId: string): Stage {
  const swapped = (id: string | null) => (id === teamId ? otherId : id === otherId ? teamId : id);
  const wholeStage = stage.format === "single-elimination";
  return {
    ...stage,
    groups: stage.groups.map((group) => ({
      ...group,
      rounds: group.rounds.map((round) =>
        wholeStage || round.matches.some(({ id }) => id === matchId)
          ? {
            ...round,
            matches: round.matches.map((match) => {
              const [first, second] = match.slots;
              return {
                ...match,
                slots: [
                  { ...first, participantId: swapped(first.participantId) },
                  { ...second, participantId: swapped(second.participantId) },
                ] as typeof match.slots,
              };
            }),
          }
          : round,
      ),
    })),
  };
}

/** Pairs of teams that meet more than once in a league, e.g. "Lions and Tigers", after places were swapped. */
export function repeatedPairs(stage: Stage): string[] {
  if (stage.format !== "round-robin") return [];
  const names = new Map(stage.participants.map(({ id, name }) => [id, name]));
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const { slots } of stage.groups.flatMap(({ rounds }) => rounds.flatMap(({ matches }) => matches))) {
    const ids = slots.flatMap(({ participantId }) => participantId ?? []).sort();
    if (ids.length < 2) continue;
    const pair = ids.join("|");
    if (seen.has(pair)) repeated.add(ids.map((id) => names.get(id)).join(" and "));
    seen.add(pair);
  }
  return [...repeated];
}

/** A match the organiser arranged. A place is null while its team is to be decided. */
export type CustomMatchType = { id: number; teamIds: [number | null, number | null] };
export type CustomRoundType = { id: number; name: string; matches: CustomMatchType[] };

/** One more than every id in use, for the next round or match. */
const nextId = (rounds: CustomRoundType[]) =>
  Math.max(0, ...rounds.flatMap(({ id, matches }) => [id, ...matches.map((match) => match.id)])) + 1;

/** Adds a round with one empty match. */
export function withNewRound(rounds: CustomRoundType[]): CustomRoundType[] {
  const id = nextId(rounds);
  return [
    ...rounds,
    { id, name: `Round ${rounds.length + 1}`, matches: [{ id: id + 1, teamIds: [null, null] }] },
  ];
}

export const withNewMatch = (rounds: CustomRoundType[], roundId: number): CustomRoundType[] =>
  rounds.map((round) =>
    round.id === roundId
      ? { ...round, matches: [...round.matches, { id: nextId(rounds), teamIds: [null, null] }] }
      : round,
  );

/**
 * Turns the organiser's own rounds into something the bracket can show. A round without a name gets its number, and one
 * without matches is left out.
 */
export function customFixtures(rounds: CustomRoundType[], teams: FixtureTeamType[]): Stage {
  const participant = (teamId: number | null) => {
    const team = teams.find(({ id }) => id === teamId);
    return team ? { id: String(team.id), name: team.name } : null;
  };
  return fromRounds(
    rounds
      .map(({ name, matches }, index) => ({
        name: name.trim() || `Round ${index + 1}`,
        matches: matches.map(({ id, teamIds: [first, second] }): MatchInput => ({
          id: String(id),
          participants: [participant(first), participant(second)],
        })),
      }))
      .filter(({ matches }) => matches.length > 0),
    { kind: "pool" },
  );
}
