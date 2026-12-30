"use server";

import { refresh } from "next/cache";
import { callBackend, changeBackend, invalid, invalidForm } from "@/common/lib/serverAction";
import type { ActionResult } from "@/common/types/ActionTypes";
import { withdrawEntry } from "@/features/teams/repository/teams.repo";
import type { LineUpPlayerRequestType } from "@/features/teams/types/TeamApiTypes";
import {
  addFixture,
  addMatch,
  deleteFixture,
  deleteMatch,
  deleteMatchEvent,
  getTournamentTeam,
  joinTournamentTeam,
  publishMatchEvent,
  renameFixture,
  resetEntryCode,
  saveFixtures,
  setMatchStatus,
  setMatchTime,
  updateLineUp,
  updateMatch,
  updateMatchEvent,
  updateTournamentTeam,
  updateTournamentTeamBanner,
} from "@/features/tournaments/repository/matches.repo";
import { segmentEvent, toMatchEvent, type EventPositionType } from "@/features/tournaments/services/footballScoring.service";
import { toMatchRequest } from "@/features/tournaments/services/rounds.service";
import type {
  FixtureStageType,
  FootballPeriodType,
  MatchStatusType,
  SaveFixturesRequestType,
} from "@/features/tournaments/types/MatchApiTypes";
import { matchValidator, roundNameValidator, type MatchValidatorType } from "@/features/tournaments/validators/fixtureValidators";
import { matchEventValidator, type MatchEventValidatorType } from "@/features/tournaments/validators/matchEventValidators";
import { teamNameTaken, toLineUp, toNewPlayer } from "@/features/tournaments/services/tournamentTeams.service";
import {
  lineUpPlayerValidator,
  tournamentTeamValidator,
  type LineUpPlayerValidatorType,
  type TournamentTeamValidatorType,
} from "@/features/tournaments/validators/tournamentTeamValidators";

/** Saves the fixtures the organiser drew or arranged, in place of the ones saved before. */
export const saveFixturesAction = async (slug: string, fixtures: SaveFixturesRequestType) =>
  changeBackend((token) => saveFixtures(slug, fixtures, token));

/** Calls the backend with the round's name once it's a valid one. The form has one field, so its message is the result's. */
async function withRoundName(
  name: string,
  request: (name: string, token: string) => Promise<unknown>,
): Promise<ActionResult> {
  const checked = roundNameValidator.safeParse(name);
  if (!checked.success) return invalid({}, checked.error.issues[0]?.message);
  return changeBackend((token) => request(checked.data, token));
}

export const addRoundAction = async (slug: string, stage: FixtureStageType, name: string) =>
  withRoundName(name, (valid, token) => addFixture(slug, { name: valid, stage }, token));

export const renameRoundAction = async (slug: string, fixtureId: number, name: string) =>
  withRoundName(name, (valid, token) => renameFixture(slug, fixtureId, valid, token));

export const deleteRoundAction = async (slug: string, fixtureId: number) =>
  changeBackend((token) => deleteFixture(slug, fixtureId, token));

export async function addMatchAction(slug: string, fixtureId: number, values: MatchValidatorType): Promise<ActionResult> {
  const form = matchValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeBackend((token) => addMatch(slug, fixtureId, toMatchRequest(form.data), token));
}

export async function updateMatchAction(matchId: number, values: MatchValidatorType): Promise<ActionResult> {
  const form = matchValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeBackend((token) => updateMatch(matchId, toMatchRequest(form.data), token));
}

export const deleteMatchAction = async (matchId: number) => changeBackend((token) => deleteMatch(matchId, token));

/** Makes the match live, unless it is already, and starts the first half. */
export const kickOffAction = async (matchId: number, live: boolean, sequenceNumber: number) =>
  changeBackend(async (token) => {
    if (!live) await setMatchStatus(matchId, "LIVE", token);
    return publishMatchEvent(matchId, segmentEvent("STARTED", "FIRST_HALF", sequenceNumber), token);
  });

/** Starts or ends a half, extra time or the shootout. */
export const changePeriodAction = async (
  matchId: number,
  change: "STARTED" | "ENDED",
  period: FootballPeriodType,
  sequenceNumber: number,
) => changeBackend((token) => publishMatchEvent(matchId, segmentEvent(change, period, sequenceNumber), token));

export async function recordEventAction(
  matchId: number,
  values: MatchEventValidatorType,
  position: EventPositionType,
): Promise<ActionResult> {
  const form = matchEventValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeBackend((token) => publishMatchEvent(matchId, toMatchEvent(form.data, position), token));
}

/** Corrects an event that was recorded before. `position` has its own sequence number. */
export async function editEventAction(
  matchId: number,
  values: MatchEventValidatorType,
  position: EventPositionType,
): Promise<ActionResult> {
  const form = matchEventValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeBackend((token) => updateMatchEvent(matchId, toMatchEvent(form.data, position), token));
}

export const deleteEventAction = async (matchId: number, sequenceNumber: number) =>
  changeBackend((token) => deleteMatchEvent(matchId, sequenceNumber, token));

/** `startTime` is what a date and time field gives, e.g. "2027-01-15T16:00". The backend checks it fits. */
export const setMatchTimeAction = async (matchId: number, startTime: string | null) =>
  changeBackend((token) => setMatchTime(matchId, startTime, token));

export const setMatchStatusAction = async (matchId: number, status: MatchStatusType) =>
  changeBackend((token) => setMatchStatus(matchId, status, token));

/** The backend only takes whole line-ups, so each change starts from the one that's saved now. */
const changeLineUp = (
  slug: string,
  entryId: number,
  change: (players: { memberId: number; roleId: number | null }[]) => LineUpPlayerRequestType[],
) =>
  changeBackend(async (token) => {
    const { players } = await getTournamentTeam(slug, entryId);
    return updateLineUp(entryId, change(toLineUp(players)), token);
  });

/** Adds one of the club team's players. */
export const addClubPlayerAction = async (slug: string, entryId: number, player: LineUpPlayerRequestType) =>
  changeLineUp(slug, entryId, (players) => [...players, player]);

/** Adds someone by name and number, who doesn't need an account. */
export async function addLineUpPlayerAction(
  slug: string,
  entryId: number,
  values: LineUpPlayerValidatorType,
): Promise<ActionResult> {
  const form = lineUpPlayerValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeLineUp(slug, entryId, (players) => [...players, toNewPlayer(form.data)]);
}

export const removeLineUpPlayerAction = async (slug: string, entryId: number, memberId: number) =>
  changeLineUp(slug, entryId, (players) => players.filter((player) => player.memberId !== memberId));

export const setLineUpRoleAction = async (slug: string, entryId: number, memberId: number, roleId: number | null) =>
  changeLineUp(slug, entryId, (players) =>
    players.map((player) => (player.memberId === memberId ? { memberId, roleId } : player)),
  );

export const resetEntryCodeAction = async (entryId: number) =>
  changeBackend((token) => resetEntryCode(entryId, token));

/** Saves the team's details in this tournament first, then its image if a new one was chosen. */
export async function updateTournamentTeamAction(
  entryId: number,
  values: TournamentTeamValidatorType,
): Promise<ActionResult> {
  const form = tournamentTeamValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  const { teamBanner, ...details } = form.data;
  const saved = await callBackend((token) => updateTournamentTeam(entryId, details, token), teamNameTaken);
  if (!saved.ok) return saved;
  if (teamBanner) {
    const uploaded = await callBackend((token) => updateTournamentTeamBanner(entryId, teamBanner, token));
    if (!uploaded.ok) {
      const message = "The details were saved, but the new image wasn't. Try the image again.";
      return { ...uploaded, message, errors: { teamBanner: "This image wasn't saved" } };
    }
  }
  refresh();
  return { ok: true };
}

/** The caller leaves the page, so there is nothing to refresh. */
export async function removeTournamentTeamAction(entryId: number): Promise<ActionResult> {
  const result = await callBackend((token) => withdrawEntry(entryId, token));
  return result.ok ? { ok: true } : result;
}

/** Adds the signed-in player to the tournament team that has this code. */
export async function joinTournamentTeamAction(entryCode: string): Promise<ActionResult> {
  const result = await callBackend((token) => joinTournamentTeam(entryCode, token));
  return result.ok ? { ok: true } : result;
}
