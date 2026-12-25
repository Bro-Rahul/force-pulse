"use server";

import { refresh } from "next/cache";
import { callBackend, changeBackend, invalid, invalidForm } from "@/common/lib/serverAction";
import type { ApiError } from "@/common/repository/apiErrors";
import {
  addTournamentTeam,
  addTournamentTeamByCode,
  updateTournamentTeamBanner,
} from "@/features/tournaments/repository/matches.repo";
import {
  addTournamentManager,
  createTournament,
  deleteTournament,
  editTournamentPermission,
  listManagedTournaments,
  removeTournamentManager,
  setTournamentStatus,
  updateSportDetail,
  updateTournamentBanner,
  updateTournamentDetails,
  updateTournamentLogo,
} from "@/features/tournaments/repository/tournaments.repo";
import {
  toCreateTournamentRequest,
  toSportDetailRequest,
  toTournamentDetailsRequest,
} from "@/features/organise/services/tournamentForms.service";
import type { ActionFailure, ActionResult } from "@/common/types/ActionTypes";
import type { TournamentPermissionType } from "@/features/tournaments/types/TournamentApiTypes";
import { teamNameTaken } from "@/features/tournaments/services/tournamentTeams.service";
import { tournamentTeamValidator, type TournamentTeamValidatorType } from "@/features/tournaments/validators/tournamentTeamValidators";
import {
  addManagerValidator,
  createTournamentValidator,
  editTournamentValidator,
  sportDetailValidator,
  type AddManagerValidatorType,
  type CreateTournamentValidatorType,
  type EditTournamentValidatorType,
  type SportDetailValidatorType,
} from "@/features/organise/validators/tournamentValidators";

/** The slug made from the name is unique, so the same name (or one that differs only in punctuation) conflicts. */
function nameTaken({ code }: ApiError): ActionFailure | undefined {
  if (code !== "DATA_INTEGRITY_ERROR") return undefined;
  const message = "A tournament with this or a very similar name already exists";
  return { ok: false, code, message, errors: { name: message } };
}

/** Returns the new tournament's slug, or null if it was saved but couldn't be looked up. The form sends the sport's own banner when none was uploaded. */
export async function createTournamentAction(
  values: CreateTournamentValidatorType,
): Promise<ActionResult<{ slug: string | null }>> {
  const form = createTournamentValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  const { bannerImage, logoImage } = form.data;
  if (!bannerImage) return invalid({ bannerImage: "Add a banner image" });

  const result = await callBackend(
    (token) => createTournament(toCreateTournamentRequest(form.data), bannerImage, logoImage, token),
    nameTaken,
  );
  if (!result.ok) return result;
  // The backend may have changed the slug to keep it unique, and only returns the id.
  const mine = await callBackend((token) => listManagedTournaments(token));
  const created = mine.ok ? mine.data?.find(({ id }) => id === result.data.id) : undefined;
  refresh();
  return { ok: true, slug: created?.slug ?? null };
}

/** Saves the sport, format and number of teams. */
export async function updateSportDetailAction(slug: string, values: SportDetailValidatorType): Promise<ActionResult> {
  const form = sportDetailValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeBackend((token) => updateSportDetail(slug, toSportDetailRequest(form.data), token));
}

/**
 * Saves the edit form: a new banner and logo first, then the details, because a new name changes the slug.
 * Returns the slug, so the form can move to the new address.
 */
export async function updateTournamentAction(
  slug: string,
  values: EditTournamentValidatorType,
): Promise<ActionResult<{ slug: string }>> {
  const form = editTournamentValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  const { bannerImage, logoImage } = form.data;

  if (bannerImage) {
    const uploaded = await callBackend((token) => updateTournamentBanner(slug, bannerImage, token));
    if (!uploaded.ok) {
      const message = "The new banner wasn't saved, so nothing was changed. Try again.";
      return { ...uploaded, message, errors: { bannerImage: "This image wasn't saved" } };
    }
  }
  if (logoImage) {
    const uploaded = await callBackend((token) => updateTournamentLogo(slug, logoImage, token));
    if (!uploaded.ok) {
      const message = "The new logo wasn't saved, and neither were your details. Try again.";
      return { ...uploaded, message, errors: { logoImage: "This image wasn't saved" } };
    }
  }

  const saved = await callBackend(
    (token) => updateTournamentDetails(slug, toTournamentDetailsRequest(form.data), token),
    nameTaken,
  );
  if (!saved.ok) return saved;
  // The old address no longer exists after a new name, so only refresh when it's the same.
  if (saved.data.slug === slug) refresh();
  return { ok: true, slug: saved.data.slug };
}

/** Adds a team that exists only in this tournament, then its banner. The team stays even if the banner fails. */
export async function addTournamentTeamAction(
  slug: string,
  values: TournamentTeamValidatorType,
): Promise<ActionResult<{ entryId: number; bannerSaved: boolean }>> {
  const form = tournamentTeamValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  const { teamBanner, ...details } = form.data;
  const added = await callBackend((token) => addTournamentTeam(slug, details, token), teamNameTaken);
  if (!added.ok) return added;
  const bannerSaved =
    !teamBanner || (await callBackend((token) => updateTournamentTeamBanner(added.data.id, teamBanner, token))).ok;
  refresh();
  return { ok: true, entryId: added.data.id, bannerSaved };
}

/** Adds an existing team by its code, under another name if one is given. */
export async function addTournamentTeamByCodeAction(slug: string, teamCode: string, name?: string): Promise<ActionResult> {
  const code = teamCode.trim();
  if (!code) return invalid({ teamCode: "Enter the team code" });
  return changeBackend(
    (token) => addTournamentTeamByCode(slug, { teamCode: code, name: name?.trim() || undefined }, token),
    teamNameTaken,
  );
}

/** Deletes (hides) a tournament. The caller leaves the page, so there is nothing to refresh here. */
export async function deleteTournamentAction(slug: string): Promise<ActionResult> {
  const result = await callBackend((token) => deleteTournament(slug, token));
  return result.ok ? { ok: true } : result;
}

/** Makes a tournament live, upcoming again (DRAFT) or finished (COMPLETED), which can't be undone. */
export const setTournamentStatusAction = async (slug: string, status: "DRAFT" | "LIVE" | "COMPLETED") =>
  changeBackend((token) => setTournamentStatus(slug, status, token));

/** Gives the person with this email access to the tournament. */
export async function addManagerAction(slug: string, values: AddManagerValidatorType): Promise<ActionResult> {
  const form = addManagerValidator.safeParse(values);
  if (!form.success) return invalidForm(form.error);
  return changeBackend(
    (token) => addTournamentManager(slug, form.data, token),
    ({ code, message }) =>
      code === "USER_NOT_FOUND" ? { ok: false, code, message, errors: { email: message } } : undefined,
  );
}

/** Adds or removes one permission of someone who already has access. */
export const setPermissionAction = async (
  slug: string,
  userId: number,
  permission: TournamentPermissionType,
  allowed: boolean,
) =>
  changeBackend((token) =>
    editTournamentPermission(slug, { userId, permission, action: allowed ? "ADD" : "REMOVE" }, token),
  );

/** Takes away all of someone's access to the tournament. */
export const removeManagerAction = async (slug: string, userId: number) =>
  changeBackend((token) => removeTournamentManager(slug, userId, token));
