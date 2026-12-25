"use server";

import { refresh } from "next/cache";
import { callBackend, changeBackend, invalidForm } from "@/common/lib/serverAction";
import type { ActionResult } from "@/common/types/ActionTypes";
import { withdrawEntry } from "@/features/teams/repository/teams.repo";
import type { LineUpPlayerRequestType } from "@/features/teams/types/TeamApiTypes";
import {
  getTournamentTeam,
  joinTournamentTeam,
  resetEntryCode,
  updateLineUp,
  updateTournamentTeam,
  updateTournamentTeamBanner,
} from "@/features/tournaments/repository/matches.repo";
import { teamNameTaken, toLineUp, toNewPlayer } from "@/features/tournaments/services/tournamentTeams.service";
import {
  lineUpPlayerValidator,
  tournamentTeamValidator,
  type LineUpPlayerValidatorType,
  type TournamentTeamValidatorType,
} from "@/features/tournaments/validators/tournamentTeamValidators";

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
