"use server";

import { callBackend, invalid } from "@/common/lib/serverAction";
import type { ApiError } from "@/common/repository/apiErrors";
import { editUserProfile, editUserSportsRoles } from "@/features/profile/repository/profile.repo";
import type { ActionFailure, ActionResult } from "@/common/types/ActionTypes";
import type { EditUserProfileRequestType } from "@/features/profile/types/UserProfileType";

const notAllowed = ({ status, code }: ApiError): ActionFailure | undefined =>
  status === 403 ? { ok: false, code, message: "You don't have permission to edit this profile." } : undefined;

/** PATCH /user/profile: only the fields passed are changed. `useSaveProfile` refreshes the page. */
export async function updateProfile(payload: EditUserProfileRequestType): Promise<ActionResult> {
  const result = await callBackend((token) => editUserProfile(payload, token), notAllowed);
  return result.ok ? { ok: true } : result;
}

/** PATCH /user/profile/sports-roles: replaces the player's sports and roles. */
export async function updateSportsRoles(playerSportsRolesIds: number[]): Promise<ActionResult> {
  if (playerSportsRolesIds.length === 0) return invalid({}, "Select at least one sport and playing role");
  const result = await callBackend((token) => editUserSportsRoles(playerSportsRolesIds, token), notAllowed);
  return result.ok ? { ok: true } : result;
}
