"use server";

import { refresh } from "next/cache";
import { callBackend, changeBackend, invalid, invalidForm } from "@/common/lib/serverAction";
import type { ApiError } from "@/common/repository/apiErrors";
import {
  addMember,
  createTeam,
  deleteTeam,
  invitePlayer,
  joinTeam,
  joinTeamByCode,
  leaveTeam,
  removeInvitedPlayer,
  removeMember,
  resetTeamCode,
  setInvitedPlayerRole,
  setMemberRole,
  transferTeam,
  updateTeam,
  updateTeamLogo,
  withdrawEntry,
} from "@/features/teams/repository/teams.repo";
import { toInviteRequest, toTeamRequest } from "@/features/teams/services/teamForms.service";
import type { ActionFailure, ActionResult } from "@/common/types/ActionTypes";
import { emailField } from "@/common/validators/fieldValidators";
import {
  invitePlayerValidator,
  teamValidator,
  type InvitePlayerValidatorType,
  type TeamValidatorType,
} from "@/features/teams/validators/teamValidators";

const nameTaken = (err: ApiError): ActionFailure | undefined =>
  err.code === "TEAM_NAME_TAKEN"
    ? { ok: false, code: err.code, message: err.message, errors: { name: "This team name is already taken" } }
    : undefined;

/** The slug is for opening the team's page. */
export async function createTeamAction(values: TeamValidatorType): Promise<ActionResult<{ slug: string }>> {
  const form = teamValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  const { teamBanner } = form.data;
  const result = await callBackend((token) => createTeam(toTeamRequest(form.data), teamBanner, token), nameTaken);
  return result.ok ? { ok: true, slug: result.data.slug } : result;
}

/** Saves the details first, then the banner if a new one was chosen. */
export async function updateTeamAction(
  teamId: number,
  values: TeamValidatorType,
): Promise<ActionResult<{ slug: string }>> {
  const form = teamValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  const { teamBanner } = form.data;
  const saved = await callBackend((token) => updateTeam(teamId, toTeamRequest(form.data), token), nameTaken);
  if (!saved.ok) return saved;
  if (teamBanner) {
    const uploaded = await callBackend((token) => updateTeamLogo(teamId, teamBanner, token));
    if (!uploaded.ok) {
      return {
        ...uploaded,
        message: "Your details were saved, but the new banner wasn't. Try the banner again.",
        errors: { teamBanner: "This image wasn't saved" },
      };
    }
  }
  refresh();
  return { ok: true, slug: saved.data.slug };
}

/** Returns what's needed to send the player their invite. */
export async function invitePlayerAction(
  teamId: number,
  values: InvitePlayerValidatorType,
): Promise<ActionResult<{ name: string; phone: string; inviteToken: string }>> {
  const form = invitePlayerValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  const player = toInviteRequest(form.data);
  const result = await callBackend((token) => invitePlayer(teamId, player, token));
  if (!result.ok) return result;
  refresh();
  return { ok: true, name: player.name, phone: player.phoneNumber.slice(-10), inviteToken: result.data.inviteToken };
}

export const setMemberRoleAction = async (teamId: number, userId: number, roleId: number | null) =>
  changeBackend((token) => setMemberRole(teamId, userId, roleId, token));

export const setInvitedRoleAction = async (teamId: number, invitedId: number, roleId: number | null) =>
  changeBackend((token) => setInvitedPlayerRole(teamId, invitedId, roleId, token));

export const removeMemberAction = async (teamId: number, userId: number) =>
  changeBackend((token) => removeMember(teamId, userId, token));

export const removeInvitedAction = async (teamId: number, invitedId: number) =>
  changeBackend((token) => removeInvitedPlayer(teamId, invitedId, token));

export const resetTeamCodeAction = async (teamId: number) =>
  changeBackend((token) => resetTeamCode(teamId, token));

export const withdrawEntryAction = async (entryId: number) => changeBackend((token) => withdrawEntry(entryId, token));

/** The caller leaves the page, so there is nothing to refresh. */
export async function leaveTeamAction(teamId: number, newAdminId: number | null): Promise<ActionResult> {
  const result = await callBackend((token, userId) => leaveTeam(teamId, userId, newAdminId, token));
  return result.ok ? { ok: true } : result;
}

/** The caller leaves the page, so there is nothing to refresh. */
export async function deleteTeamAction(teamId: number): Promise<ActionResult> {
  const result = await callBackend((token) => deleteTeam(teamId, token));
  return result.ok ? { ok: true } : result;
}

export async function joinTeamAction(inviteToken: string): Promise<ActionResult<{ slug: string }>> {
  const result = await callBackend((token) => joinTeam(inviteToken, token));
  return result.ok ? { ok: true, slug: result.data.slug } : result;
}

export async function joinTeamByCodeAction(teamCode: string): Promise<ActionResult<{ slug: string }>> {
  const result = await callBackend((token) => joinTeamByCode(teamCode, token));
  return result.ok ? { ok: true, slug: result.data.slug } : result;
}

/** Adds someone who already has an account to the team. */
export async function addMemberAction(teamId: number, email: string): Promise<ActionResult> {
  const valid = emailField.safeParse(email);
  if (!valid.success) return invalid({ email: "Enter a valid email address" });
  return changeBackend(
    (token) => addMember(teamId, valid.data, token),
    ({ code, message }) =>
      code === "USER_NOT_FOUND" || code === "TEAM_PLAYER_ALREADY_IN_TEAM"
        ? { ok: false, code, message, errors: { email: message } }
        : undefined,
  );
}

export const transferTeamAction = async (teamId: number, newAdminId: number) =>
  changeBackend((token) => transferTeam(teamId, newAdminId, token));
