"use server";

import { getServerSession } from "next-auth";
import { refresh } from "next/cache";
import { options } from "@/app/api/auth/[...nextauth]/options";
import { BANNER_TYPES, MAX_BANNER_BYTES, SPORT_LABELS } from "@/constants/tournaments";
import { isBackendTokenExpired } from "@/lib/backendToken";
import { ApiError } from "@/repository/apiErrors";
import {
  addMember,
  createTeam,
  deleteTeam,
  enterTournament,
  invitePlayer,
  joinTeam,
  leaveTeam,
  removeInvitedPlayer,
  removeMember,
  resetInviteLink,
  setInvitedPlayerRole,
  setMemberRole,
  transferTeam,
  updateTeam,
  updateTeamLogo,
  withdrawEntry,
} from "@/repository/teams/teams.repo";
import type { EntryPlayerType } from "@/types/teams/TeamApiTypes";
import type { SportType } from "@/types/tournaments/TournamentApiTypes";
import { indianMobileRegex } from "@/validators/onBoardingValidators";

type ActionFailure = { ok: false; code: string; message: string; errors?: Record<string, string> };
export type TeamActionResult = { ok: true } | ActionFailure;
/** For actions that end on the team's page. */
export type TeamSlugResult = { ok: true; slug: string } | ActionFailure;

const invalid = (errors: Record<string, string>): ActionFailure => ({
  ok: false,
  code: "VALIDATION_ERROR",
  message: "Check the highlighted fields",
  errors,
});

function toFailure(err: unknown): ActionFailure {
  if (!(err instanceof ApiError)) {
    return { ok: false, code: "UNKNOWN", message: "Something went wrong. Please try again." };
  }
  if (err.code === "NETWORK_ERROR") {
    return { ok: false, code: err.code, message: "Can't reach the server. Try again in a moment." };
  }
  const errors = err.code === "TEAM_NAME_TAKEN" ? { name: "This team name is already taken" } : err.fieldErrors;
  return { ok: false, code: err.code, message: err.message, errors };
}

/** Calls the backend as the signed-in user, who the backend checks is allowed to do this. */
async function call<T>(
  request: (token: string, userId: number) => Promise<T>,
): Promise<{ ok: true; data: T } | ActionFailure> {
  const user = (await getServerSession(options))?.user;
  if (!user?.token || isBackendTokenExpired(user.token)) {
    return { ok: false, code: "SESSION_EXPIRED", message: "Your session has expired. Sign in again to continue." };
  }
  try {
    return { ok: true, data: await request(user.token, user.id) };
  } catch (err) {
    return toFailure(err);
  }
}

/** For changes that stay on the page: shows the new data on success. */
async function change(request: (token: string, userId: number) => Promise<unknown>): Promise<TeamActionResult> {
  const result = await call(request);
  if (!result.ok) return result;
  refresh();
  return { ok: true };
}

const isSport = (value: string): value is SportType => Object.hasOwn(SPORT_LABELS, value);

function readTeam(formData: FormData) {
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const sport = text("sport");
  const file = formData.get("teamBanner");
  const logo = file instanceof File && file.size > 0 ? file : null;

  const errors: Record<string, string> = {};
  if (!text("name")) errors.name = "Enter a team name";
  else if (text("name").length > 60) errors.name = "Use 60 characters or fewer";
  if (!isSport(sport)) errors.sport = "Choose a sport";
  if (logo && !BANNER_TYPES.includes(logo.type)) errors.teamBanner = "Choose a PNG, JPG or WebP image";
  else if (logo && logo.size > MAX_BANNER_BYTES) errors.teamBanner = "Choose an image of 1 MB or less";

  const payload = isSport(sport)
    ? { name: text("name"), sport, address: text("address"), teamBio: text("teamBio") }
    : null;
  return { payload, logo, errors };
}

export async function createTeamAction(formData: FormData): Promise<TeamSlugResult> {
  const { payload, logo, errors } = readTeam(formData);
  if (!payload || Object.keys(errors).length > 0) return invalid(errors);
  const result = await call((token) => createTeam(payload, logo, token));
  return result.ok ? { ok: true, slug: result.data.slug } : result;
}

/** Saves the details first, then the logo if a new one was chosen. */
export async function updateTeamAction(teamId: number, formData: FormData): Promise<TeamSlugResult> {
  const { payload, logo, errors } = readTeam(formData);
  if (!payload || Object.keys(errors).length > 0) return invalid(errors);
  const saved = await call((token) => updateTeam(teamId, payload, token));
  if (!saved.ok) return saved;
  if (logo) {
    const uploaded = await call((token) => updateTeamLogo(teamId, logo, token));
    if (!uploaded.ok) {
      return {
        ...uploaded,
        message: "Your details were saved, but the new logo wasn't. Try the logo again.",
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
  formData: FormData,
): Promise<{ ok: true; name: string; phone: string; inviteToken: string } | ActionFailure> {
  const name = String(formData.get("name") ?? "").trim();
  const phoneNumber = String(formData.get("phoneNumber") ?? "").replace(/[\s-]/g, "");
  const roleId = Number(formData.get("roleId")) || null;
  const errors: Record<string, string> = {};
  if (!name) errors.name = "Enter the player's name";
  else if (name.length > 100) errors.name = "Use 100 characters or fewer";
  if (!indianMobileRegex.test(phoneNumber)) errors.phoneNumber = "Enter a valid Indian mobile number";
  if (Object.keys(errors).length > 0) return invalid(errors);
  const result = await call((token) => invitePlayer(teamId, { name, phoneNumber, roleId }, token));
  if (!result.ok) return result;
  refresh();
  return { ok: true, name, phone: phoneNumber.slice(-10), inviteToken: result.data.inviteToken };
}

export const setMemberRoleAction = async (teamId: number, userId: number, roleId: number | null) =>
  change((token) => setMemberRole(teamId, userId, roleId, token));

export const setInvitedRoleAction = async (teamId: number, invitedId: number, roleId: number | null) =>
  change((token) => setInvitedPlayerRole(teamId, invitedId, roleId, token));

export const removeMemberAction = async (teamId: number, userId: number) =>
  change((token) => removeMember(teamId, userId, token));

export const removeInvitedAction = async (teamId: number, invitedId: number) =>
  change((token) => removeInvitedPlayer(teamId, invitedId, token));

export const resetInviteLinkAction = async (teamId: number) => change((token) => resetInviteLink(teamId, token));

export const enterTournamentAction = async (
  tournamentSlug: string,
  categorySlug: string,
  teamId: number,
  players: EntryPlayerType[],
) => change((token) => enterTournament(tournamentSlug, categorySlug, teamId, players, token));

export const withdrawEntryAction = async (entryId: number) => change((token) => withdrawEntry(entryId, token));

/** The caller leaves the page, so there is nothing to refresh. */
export async function leaveTeamAction(teamId: number, newAdminId: number | null): Promise<TeamActionResult> {
  const result = await call((token, userId) => leaveTeam(teamId, userId, newAdminId, token));
  return result.ok ? { ok: true } : result;
}

/** The caller leaves the page, so there is nothing to refresh. */
export async function deleteTeamAction(teamId: number): Promise<TeamActionResult> {
  const result = await call((token) => deleteTeam(teamId, token));
  return result.ok ? { ok: true } : result;
}

export async function joinTeamAction(inviteToken: string): Promise<TeamSlugResult> {
  const result = await call((token) => joinTeam(inviteToken, token));
  return result.ok ? { ok: true, slug: result.data.slug } : result;
}

/** Adds someone who already has an account to the team. */
export async function addMemberAction(teamId: number, formData: FormData): Promise<TeamActionResult> {
  const email = String(formData.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return invalid({ email: "Enter a valid email address" });
  const result = await change((token) => addMember(teamId, email, token));
  if (result.ok || (result.code !== "USER_NOT_FOUND" && result.code !== "TEAM_PLAYER_ALREADY_IN_TEAM")) return result;
  return { ...result, errors: { email: result.message } };
}

export const transferTeamAction = async (teamId: number, newAdminId: number) =>
  change((token) => transferTeam(teamId, newAdminId, token));
